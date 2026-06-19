import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { writeFile, rm, mkdir } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import { promisify } from "util";

const execAsync = promisify(exec);

// Augment PATH with common JDK locations on macOS / Linux
const JAVA_PATH = [
  "/opt/homebrew/opt/openjdk/bin",       // macOS Apple Silicon (Homebrew)
  "/usr/local/opt/openjdk/bin",           // macOS Intel (Homebrew)
  "/usr/lib/jvm/default-java/bin",        // Ubuntu/Debian
  "/usr/lib/jvm/java-21-openjdk-amd64/bin",
  "/usr/bin",
  "/usr/local/bin",
  process.env.JAVA_HOME ? `${process.env.JAVA_HOME}/bin` : "",
  process.env.PATH ?? "",
]
  .filter(Boolean)
  .join(":");

export async function POST(req: NextRequest) {
  let code: string;
  try {
    const body = await req.json();
    code = body.code;
  } catch {
    return NextResponse.json({ type: "error", output: "Invalid request body." }, { status: 400 });
  }

  if (!code || typeof code !== "string" || code.length > 60_000) {
    return NextResponse.json({ type: "error", output: "Invalid or missing code." }, { status: 400 });
  }

  const id = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
  const dir = join(tmpdir(), `sd-java-${id}`);
  const file = join(dir, "Main.java");
  const env = { ...process.env, PATH: JAVA_PATH };

  try {
    await mkdir(dir, { recursive: true });
    await writeFile(file, code, "utf8");

    // ── Compile ──────────────────────────────────────────────────
    try {
      await execAsync(`javac "${file}"`, { cwd: dir, timeout: 15_000, env });
    } catch (e: unknown) {
      const err = e as { stderr?: string; stdout?: string; message?: string };
      const msg = (err.stderr || err.stdout || err.message || "Compilation failed").trim();

      if (/not found|ENOENT|No such file/i.test(msg)) {
        return NextResponse.json({
          type: "error",
          output:
            "javac not found — JDK is not installed or not in PATH.\n\n" +
            "Install it:\n  macOS (Homebrew): brew install openjdk\n  Ubuntu/Debian:    sudo apt install default-jdk\n\n" +
            "Then restart the dev server.",
        });
      }
      return NextResponse.json({ type: "compile_error", output: msg });
    }

    // ── Run ──────────────────────────────────────────────────────
    let stdout = "";
    let stderr = "";
    try {
      const result = await execAsync(`java -cp "${dir}" Main`, {
        cwd: dir,
        timeout: 10_000,
        env,
      });
      stdout = result.stdout;
      stderr = result.stderr;
    } catch (e: unknown) {
      const err = e as { stdout?: string; stderr?: string; message?: string; killed?: boolean };
      if (err.killed) {
        return NextResponse.json({ type: "error", output: "Execution timed out (10 s limit)." });
      }
      stdout = err.stdout ?? "";
      stderr = err.stderr || err.message || "Runtime error";
    }

    const out = [stdout, stderr ? `STDERR:\n${stderr}` : ""]
      .filter(Boolean)
      .join("\n")
      .trim();

    return NextResponse.json({ type: "success", output: out || "(no output)" });
  } catch (e: unknown) {
    const err = e as { message?: string };
    return NextResponse.json({ type: "error", output: err.message ?? "Unknown error" });
  } finally {
    rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
