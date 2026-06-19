"use client";

import { useEffect, useMemo, useState } from "react";

type Difficulty = "Easy" | "Medium" | "Hard";
type Company = "JPMorgan" | "Morgan Stanley" | "Goldman Sachs";

type DsaQuestion = {
  id: string;
  title: string;
  difficulty: Difficulty;
  companies: Company[];
  topic: string;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  hints: string[];
  approach: string[];
};

const QUESTIONS: DsaQuestion[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    companies: ["JPMorgan", "Goldman Sachs"],
    topic: "Arrays / Hash Map",
    description:
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i] ≤ 10⁹", "Exactly one valid answer exists"],
    hints: [
      "Can you use a hash map to store complements?",
      "For each number x, check if (target − x) already exists in the map.",
      "Store { value: index } so you can return both indices immediately.",
    ],
    approach: [
      "Brute force O(n²): check every pair — too slow for 10⁴ elements.",
      "Optimal O(n): single-pass hash map. For each nums[i], look up (target − nums[i]) in the map.",
      "If found, return [map[target − nums[i]], i]. Otherwise insert { nums[i]: i }.",
      "Checking before inserting naturally prevents using the same index twice.",
    ],
  },
  {
    id: "buy-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    companies: ["JPMorgan", "Morgan Stanley"],
    topic: "Arrays / Greedy",
    description:
      "You are given an array prices where prices[i] is the price of a given stock on the i-th day.\n\nYou want to maximize profit by choosing a single day to buy and a single day to sell in the future. Return the maximum profit achievable. If no profit is possible, return 0.",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explanation: "Buy on day 2 (price=1), sell on day 5 (price=6). Profit = 6−1 = 5." },
      { input: "prices = [7,6,4,3,1]", output: "0", explanation: "Prices only decrease; no profitable transaction possible." },
    ],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    hints: [
      "Track the minimum price seen so far as you iterate.",
      "At each day, what is the profit if you sell today?",
      "You only need one pass — O(n) with O(1) space.",
    ],
    approach: [
      "Track minPrice = Infinity and maxProfit = 0.",
      "For each price: update minPrice = min(minPrice, price), then maxProfit = max(maxProfit, price − minPrice).",
      "This greedy approach works because we always buy at the lowest point seen before the current day.",
      "Highly relevant in finance: models simple single-trade P&L optimization.",
    ],
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    companies: ["Goldman Sachs", "Morgan Stanley"],
    topic: "Stack",
    description:
      "Given a string s containing only '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if: open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.",
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "([)]"', output: "false" },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴", "s consists of parentheses only '()[]{}'"],
    hints: [
      "Use a stack. Push opening brackets; for closing brackets, check the top of the stack.",
      "Define a map of closing → opening brackets for clean lookup.",
      "At the end, the stack should be empty for a valid string.",
    ],
    approach: [
      "Use a stack. Iterate through each character.",
      "If it's an opening bracket, push it.",
      "If it's a closing bracket, check if the stack top is the matching opener. If not, return false.",
      "After iteration, the string is valid only if the stack is empty.",
    ],
  },
  {
    id: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Medium",
    companies: ["JPMorgan", "Morgan Stanley"],
    topic: "Arrays / Sorting",
    description:
      "Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the intervals in the input.",
    examples: [
      { input: "intervals = [[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]", explanation: "[1,3] and [2,6] overlap → merge to [1,6]." },
      { input: "intervals = [[1,4],[4,5]]", output: "[[1,5]]", explanation: "Intervals touch at 4." },
    ],
    constraints: ["1 ≤ intervals.length ≤ 10⁴", "intervals[i].length == 2", "0 ≤ start_i ≤ end_i ≤ 10⁴"],
    hints: [
      "Sort intervals by start time first.",
      "After sorting, two intervals overlap if the next start ≤ current end.",
      "When merging, update the end to max(current.end, next.end).",
    ],
    approach: [
      "Sort intervals by start. Initialize result with the first interval.",
      "For each subsequent interval: if its start ≤ result.last.end, extend end to max of both ends.",
      "Otherwise, push it as a new interval.",
      "O(n log n) due to sorting; O(n) after. Finance use case: merging overlapping time windows, trade sessions.",
    ],
  },
  {
    id: "maximum-subarray",
    title: "Maximum Subarray",
    difficulty: "Medium",
    companies: ["JPMorgan", "Morgan Stanley", "Goldman Sachs"],
    topic: "Dynamic Programming / Kadane's Algorithm",
    description:
      "Given an integer array nums, find the subarray with the largest sum and return its sum.\n\nA subarray is a contiguous part of an array.",
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "Subarray [4,−1,2,1] has the largest sum = 6." },
      { input: "nums = [1]", output: "1" },
      { input: "nums = [5,4,-1,7,8]", output: "23" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    hints: [
      "At each position, decide: extend the current subarray or start a new one from here?",
      "currentSum = max(num, currentSum + num)",
      "Track the global maximum across all positions.",
    ],
    approach: [
      "Kadane's Algorithm: O(n) time, O(1) space.",
      "currentSum = nums[0], maxSum = nums[0].",
      "For i from 1: currentSum = max(nums[i], currentSum + nums[i]); maxSum = max(maxSum, currentSum).",
      "Finance relevance: maximum profit window in daily P&L, identifying peak performance streaks.",
    ],
  },
  {
    id: "lru-cache",
    title: "LRU Cache",
    difficulty: "Medium",
    companies: ["Goldman Sachs", "JPMorgan"],
    topic: "Design / Hash Map + Doubly Linked List",
    description:
      "Design a data structure that follows the Least Recently Used (LRU) cache constraints.\n\nImplement the LRUCache class:\n• LRUCache(int capacity) — initialize with positive capacity\n• int get(key) — return value if key exists, else -1\n• void put(key, value) — update or insert key. If capacity exceeded, evict the LRU key.\n\nBoth operations must run in O(1) average time.",
    examples: [
      {
        input: 'LRUCache(2)\nput(1,1) → cache={1:1}\nput(2,2) → cache={1:1,2:2}\nget(1) → 1 (now 1 is MRU)\nput(3,3) → evicts key 2 → cache={1:1,3:3}\nget(2) → -1',
        output: "[null,null,null,1,null,-1,...]",
      },
    ],
    constraints: ["1 ≤ capacity ≤ 3000", "0 ≤ key, value ≤ 10⁴", "Up to 2×10⁵ calls to get and put"],
    hints: [
      "A hash map alone can't maintain insertion/access order efficiently.",
      "Pair the hash map with a doubly linked list — map gives O(1) lookup, list maintains order.",
      "Keep dummy head and tail nodes to simplify edge-case handling.",
    ],
    approach: [
      "HashMap<key, Node> + Doubly Linked List (head = MRU, tail = LRU).",
      "get: if key in map, move node to head, return value. Else return -1.",
      "put: if key exists, update and move to head. If new: add to head, insert in map. If over capacity, remove tail node and delete from map.",
      "Finance: caching real-time price feeds, position summaries, or session data with bounded memory.",
    ],
  },
  {
    id: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Medium",
    companies: ["Morgan Stanley", "Goldman Sachs"],
    topic: "Graph / BFS / DFS",
    description:
      "Given an m×n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands.\n\nAn island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.",
    examples: [
      {
        input: 'grid = [\n  ["1","1","1","1","0"],\n  ["1","1","0","1","0"],\n  ["1","1","0","0","0"],\n  ["0","0","0","0","0"]\n]',
        output: "1",
      },
      {
        input: 'grid = [\n  ["1","1","0","0","0"],\n  ["1","1","0","0","0"],\n  ["0","0","1","0","0"],\n  ["0","0","0","1","1"]\n]',
        output: "3",
      },
    ],
    constraints: ["m, n ∈ [1,300]", 'grid[i][j] is "0" or "1"'],
    hints: [
      "Iterate through each cell. When you find a '1', increment count and mark all connected '1's.",
      "Use DFS or BFS to mark connected land cells — flip them to '0' or use a visited set.",
      "4-directional movement: up, down, left, right.",
    ],
    approach: [
      "For each unvisited '1': increment islands, then DFS/BFS to mark all connected '1's as visited.",
      "DFS: grid[r][c] = '0' (mark), recurse on 4 neighbors.",
      "Time O(m×n), Space O(m×n) worst case for call stack.",
      "Finance analogy: counting connected component clusters in dependency graphs (e.g., correlated risk factors).",
    ],
  },
  {
    id: "course-schedule",
    title: "Course Schedule",
    difficulty: "Medium",
    companies: ["Morgan Stanley", "Goldman Sachs"],
    topic: "Graph / Topological Sort",
    description:
      "There are numCourses courses labeled 0 to numCourses−1. You are given an array prerequisites where prerequisites[i] = [a_i, b_i] means you must take course b_i first before a_i.\n\nReturn true if you can finish all courses, false otherwise.",
    examples: [
      { input: "numCourses = 2, prerequisites = [[1,0]]", output: "true", explanation: "Take course 0 then 1." },
      { input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false", explanation: "Cycle: 0→1→0." },
    ],
    constraints: ["1 ≤ numCourses ≤ 2000", "0 ≤ prerequisites.length ≤ 5000", "No duplicate prerequisites"],
    hints: [
      "Model as a directed graph: prerequisites are edges.",
      "The question reduces to: does this directed graph contain a cycle?",
      "Use DFS with three states: unvisited (0), in-progress (1), done (2).",
    ],
    approach: [
      "Build adjacency list. Run DFS on each unvisited node.",
      "Mark node as in-progress (1) before visiting neighbors. If you encounter an in-progress node, cycle detected.",
      "Mark as done (2) after all neighbors processed.",
      "Alternatively, use BFS Kahn's algorithm with in-degree tracking. Finance: task/job dependency scheduling, clearing chains.",
    ],
  },
  {
    id: "word-break",
    title: "Word Break",
    difficulty: "Medium",
    companies: ["Morgan Stanley"],
    topic: "Dynamic Programming",
    description:
      "Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.",
    examples: [
      { input: 's = "leetcode", wordDict = ["leet","code"]', output: "true", explanation: '"leetcode" = "leet" + "code".' },
      { input: 's = "applepenapple", wordDict = ["apple","pen"]', output: "true" },
      { input: 's = "catsandog", wordDict = ["cats","dog","sand","and","cat"]', output: "false" },
    ],
    constraints: ["1 ≤ s.length ≤ 300", "1 ≤ wordDict.length ≤ 1000", "All strings consist of lowercase English letters"],
    hints: [
      "Let dp[i] = true if s[0..i−1] can be segmented using the dictionary.",
      "dp[0] = true (empty prefix). For each i, check all j < i: dp[j] && wordDict contains s[j..i].",
      "Use a Set for O(1) word lookups.",
    ],
    approach: [
      "dp array of size n+1. dp[0] = true.",
      "For i from 1 to n: for j from 0 to i: if dp[j] && wordSet.has(s.slice(j,i)), set dp[i] = true.",
      "Return dp[n]. O(n²) time with O(n) space.",
      "Finance: parsing structured message formats, FIX protocol field validation.",
    ],
  },
  {
    id: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "Hard",
    companies: ["Goldman Sachs", "JPMorgan"],
    topic: "Two Pointers / Stack",
    description:
      "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" },
      { input: "height = [4,2,0,3,2,5]", output: "9" },
    ],
    constraints: ["n == height.length", "1 ≤ n ≤ 2×10⁴", "0 ≤ height[i] ≤ 10⁵"],
    hints: [
      "Water at position i = min(maxLeft[i], maxRight[i]) − height[i].",
      "Precompute left max and right max arrays for O(n) time O(n) space.",
      "Can you do O(1) space with two pointers?",
    ],
    approach: [
      "Two-pointer O(n) time O(1) space: left=0, right=n−1, leftMax=0, rightMax=0.",
      "If height[left] < height[right]: if height[left] ≥ leftMax, update leftMax; else add leftMax−height[left] to water. Move left++.",
      "Else: mirror logic for right side. Move right--.",
      "Key insight: whichever side is shorter determines the water level at that position.",
    ],
  },
  {
    id: "jump-game",
    title: "Jump Game",
    difficulty: "Medium",
    companies: ["JPMorgan", "Goldman Sachs"],
    topic: "Greedy / Arrays",
    description:
      "You are given an integer array nums where each element represents your maximum jump length at that position. Starting from index 0, determine if you can reach the last index.",
    examples: [
      { input: "nums = [2,3,1,1,4]", output: "true", explanation: "Jump 1 step from index 0 → 1, then 3 steps to the last index." },
      { input: "nums = [3,2,1,0,4]", output: "false", explanation: "You always arrive at index 3 (max jump = 0); can never pass it." },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "0 ≤ nums[i] ≤ 10⁵"],
    hints: [
      "Track the farthest index you can reach as you iterate.",
      "If current index i > maxReach at any point, you're stuck.",
      "You don't need to simulate every jump — just track the boundary.",
    ],
    approach: [
      "Greedy: maintain maxReach = 0. Iterate i from 0 to n−1.",
      "If i > maxReach → return false. Update maxReach = max(maxReach, i + nums[i]).",
      "If the loop completes, return true. O(n) time, O(1) space.",
      "Finance: reachability checks in workflow/state-machine automation.",
    ],
  },
  {
    id: "gas-station",
    title: "Gas Station",
    difficulty: "Medium",
    companies: ["JPMorgan"],
    topic: "Greedy / Arrays",
    description:
      "There are n gas stations along a circular route. gas[i] is fuel available at station i; cost[i] is fuel needed to travel to the next station.\n\nReturn the starting station index if you can complete the full circuit once in the clockwise direction, or −1 if impossible. A solution is guaranteed to be unique.",
    examples: [
      { input: "gas = [1,2,3,4,5], cost = [3,4,5,1,2]", output: "3", explanation: "Start at 3: 4−1=3 → +5−2=6 → +1−3=4 → +2−4=2 → +3−5=0. Circuit complete." },
      { input: "gas = [2,3,4], cost = [3,4,3]", output: "-1" },
    ],
    constraints: ["n == gas.length == cost.length", "1 ≤ n ≤ 10⁵", "0 ≤ gas[i], cost[i] ≤ 10⁴"],
    hints: [
      "If total gas < total cost, the answer is always −1.",
      "If total gas ≥ total cost, a valid start always exists.",
      "When your running tank goes negative, reset the start to i+1.",
    ],
    approach: [
      "Track totalTank and currentTank. For each station add (gas[i] − cost[i]) to both.",
      "If currentTank < 0: set start = i + 1, reset currentTank = 0.",
      "Return start if totalTank ≥ 0, else −1. O(n) time, O(1) space.",
      "Key insight: if a solution exists, the station after the last deficit reset is always valid.",
    ],
  },
  {
    id: "task-scheduler",
    title: "Task Scheduler",
    difficulty: "Medium",
    companies: ["JPMorgan", "Morgan Stanley"],
    topic: "Greedy / Counting",
    description:
      "Given a list of CPU tasks A–Z and a cooldown integer n, return the minimum number of time units to finish all tasks. The same task must wait at least n intervals before running again. The CPU may be idle during the wait.",
    examples: [
      { input: 'tasks = ["A","A","A","B","B","B"], n = 2', output: "8", explanation: "A→B→idle→A→B→idle→A→B" },
      { input: 'tasks = ["A","A","A","B","B","B"], n = 0', output: "6" },
    ],
    constraints: ["1 ≤ tasks.length ≤ 10⁴", "tasks[i] is uppercase English letter", "0 ≤ n ≤ 100"],
    hints: [
      "The most-frequent task sets the pace — it determines how many 'frames' are needed.",
      "Frame size = n + 1. Total slots = (maxFreq − 1) × (n + 1) + countOfMaxFreqTasks.",
      "Answer = max(formula, tasks.length) — many varied tasks fill slots without idle time.",
    ],
    approach: [
      "Count task frequencies. Find maxFreq and how many tasks share that frequency.",
      "minTime = (maxFreq − 1) * (n + 1) + countOfMaxFreqTasks.",
      "Return Math.max(minTime, tasks.length). O(n) time.",
      "Finance: batch job scheduling with mandatory cooldowns between runs (e.g. rate-limited API calls).",
    ],
  },
  {
    id: "non-overlapping-intervals",
    title: "Non-overlapping Intervals",
    difficulty: "Medium",
    companies: ["JPMorgan"],
    topic: "Greedy / Intervals",
    description:
      "Given an array of intervals, return the minimum number of intervals to remove so that the remaining intervals are non-overlapping.",
    examples: [
      { input: "intervals = [[1,2],[2,3],[3,4],[1,3]]", output: "1", explanation: "Remove [1,3]. Remaining [1,2],[2,3],[3,4] are non-overlapping." },
      { input: "intervals = [[1,2],[1,2],[1,2]]", output: "2" },
      { input: "intervals = [[1,2],[2,3]]", output: "0" },
    ],
    constraints: ["1 ≤ intervals.length ≤ 10⁵", "-5×10⁴ ≤ start < end ≤ 5×10⁴"],
    hints: [
      "Equivalently: find the maximum number of non-overlapping intervals you can keep.",
      "Sort by end time. Always keep the interval that ends earliest.",
      "Answer = total intervals − count kept.",
    ],
    approach: [
      "Sort by end time. Set end = −Infinity, keep = 0.",
      "For each interval: if start ≥ end (no overlap), keep it — update end = interval.end, keep++.",
      "Otherwise skip it. Return intervals.length − keep. O(n log n).",
      "Finance: scheduling non-conflicting trade windows or audit time-slots.",
    ],
  },
  {
    id: "minimum-arrows",
    title: "Minimum Arrows to Burst Balloons",
    difficulty: "Medium",
    companies: ["JPMorgan", "Goldman Sachs"],
    topic: "Greedy / Intervals",
    description:
      "Balloons are represented as horizontal ranges [x_start, x_end]. An arrow shot at x bursts every balloon where x_start ≤ x ≤ x_end.\n\nReturn the minimum number of arrows needed to burst all balloons.",
    examples: [
      { input: "points = [[10,16],[2,8],[1,6],[7,12]]", output: "2", explanation: "Arrow at x=6 bursts [2,8],[1,6]. Arrow at x=11 bursts [10,16],[7,12]." },
      { input: "points = [[1,2],[3,4],[5,6],[7,8]]", output: "4" },
      { input: "points = [[1,2],[2,3],[3,4],[4,5]]", output: "2" },
    ],
    constraints: ["1 ≤ points.length ≤ 10⁵", "-2³¹ ≤ x_start < x_end ≤ 2³¹−1"],
    hints: [
      "Sort by end coordinate.",
      "Fire each arrow at the end of the first balloon — this maximises overlap coverage.",
      "When the next balloon starts after the current arrow, a new arrow is needed.",
    ],
    approach: [
      "Sort by end. arrows = 1, arrowPos = points[0][1].",
      "For each balloon: if start > arrowPos → arrows++, arrowPos = balloon.end.",
      "Return arrows. O(n log n). Very similar to Non-overlapping Intervals.",
      "Finance: minimum audit checks to cover all overlapping date ranges; minimum probes to cover correlated risk windows.",
    ],
  },
];

const DIFFICULTY_COLOR: Record<Difficulty, string> = {
  Easy: "bg-emerald-900/50 text-emerald-300",
  Medium: "bg-amber-900/50 text-amber-300",
  Hard: "bg-red-900/50 text-red-300",
};

const COMPANY_COLOR: Record<Company, string> = {
  JPMorgan: "bg-blue-900/40 text-blue-300",
  "Morgan Stanley": "bg-purple-900/40 text-purple-300",
  "Goldman Sachs": "bg-sky-900/40 text-sky-300",
};

const ALL_COMPANIES: Company[] = ["JPMorgan", "Morgan Stanley", "Goldman Sachs"];
const ALL_DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

const JAVA_TEMPLATE = `import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        // Test your solution here
        System.out.println("Hello, Java!");
    }

    // Write your method below
    // public int[] twoSum(int[] nums, int target) {
    //     Map<Integer, Integer> map = new HashMap<>();
    //     for (int i = 0; i < nums.length; i++) {
    //         int comp = target - nums[i];
    //         if (map.containsKey(comp)) return new int[]{map.get(comp), i};
    //         map.put(nums[i], i);
    //     }
    //     return new int[]{};
    // }
}`;

export default function DsaPage() {
  const [companyFilter, setCompanyFilter] = useState<Company | "All">("All");
  const [diffFilter, setDiffFilter] = useState<Difficulty | "All">("All");
  const [activeId, setActiveId] = useState(QUESTIONS[0].id);
  const [showHints, setShowHints] = useState(false);
  const [showApproach, setShowApproach] = useState(false);
  const [code, setCode] = useState(JAVA_TEMPLATE);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const filtered = useMemo(
    () =>
      QUESTIONS.filter(
        (q) =>
          (companyFilter === "All" || q.companies.includes(companyFilter)) &&
          (diffFilter === "All" || q.difficulty === diffFilter)
      ),
    [companyFilter, diffFilter]
  );

  const active = useMemo(
    () => QUESTIONS.find((q) => q.id === activeId) ?? QUESTIONS[0],
    [activeId]
  );

  useEffect(() => {
    if (!timerRunning || timeLeft === 0) return;
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (timeLeft === 0) setTimerRunning(false);
  }, [timeLeft]);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, "00")}:${(s % 60).toString().padStart(2, "00")}`;

  const runCode = async () => {
    setIsRunning(true);
    setOutput("");
    try {
      const res = await fetch("/api/run-java", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (data.type === "compile_error") {
        setOutput("── Compile Error ──\n" + data.output);
      } else if (data.type === "error") {
        setOutput("── Error ──\n" + data.output);
      } else {
        setOutput(data.output ?? "(no output)");
      }
    } catch {
      setOutput("── Error ──\nCould not reach the local execution server.");
    } finally {
      setIsRunning(false);
    }
  };

  // Reset hints/approach when question changes
  useEffect(() => {
    setShowHints(false);
    setShowApproach(false);
  }, [activeId]);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#f7f2e8_0%,_#efe3cf_30%,_#e8dac2_55%,_#ddd0b7_100%)] p-4 md:p-8">
      <main className="mx-auto grid w-full max-w-[1300px] gap-5 lg:grid-cols-[1.1fr_1.4fr]">

        {/* Left panel */}
        <section className="rounded-3xl border border-black/10 bg-[#1f1d1a] p-6 text-[#f8f1e5] shadow-[0_20px_45px_rgba(31,29,26,0.28)] md:p-7">
          <p className="text-xs uppercase tracking-[0.22em] text-[#d5b074]">DSA Practice</p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight md:text-3xl">
            JPMorgan · Morgan Stanley · Goldman Sachs
          </h1>

          {/* Company filter */}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCompanyFilter("All")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${companyFilter === "All" ? "bg-[#d5b074] text-[#1f1d1a]" : "border border-[#f2d8a7]/20 text-[#f8f1e5]/70 hover:bg-[#2c2823]"}`}
            >
              All
            </button>
            {ALL_COMPANIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCompanyFilter(c)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${companyFilter === c ? "bg-[#d5b074] text-[#1f1d1a]" : "border border-[#f2d8a7]/20 text-[#f8f1e5]/70 hover:bg-[#2c2823]"}`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Difficulty filter */}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setDiffFilter("All")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${diffFilter === "All" ? "bg-[#d5b074] text-[#1f1d1a]" : "border border-[#f2d8a7]/20 text-[#f8f1e5]/70 hover:bg-[#2c2823]"}`}
            >
              All
            </button>
            {ALL_DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${diffFilter === d ? "bg-[#d5b074] text-[#1f1d1a]" : "border border-[#f2d8a7]/20 text-[#f8f1e5]/70 hover:bg-[#2c2823]"}`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Question list */}
          <div className="mt-4 space-y-1 max-h-44 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-[#f8f1e5]/50 py-2">No questions match these filters.</p>
            ) : (
              filtered.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveId(q.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${activeId === q.id ? "bg-[#2c2823] text-[#f2d8a7]" : "text-[#f8f1e5]/80 hover:bg-[#28241f]"}`}
                >
                  <span>{q.title}</span>
                  <span className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${DIFFICULTY_COLOR[q.difficulty]}`}>
                    {q.difficulty}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Active question detail */}
          <article className="mt-4 rounded-2xl border border-[#f2d8a7]/25 bg-[#28241f] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#ffe4b8]">{active.title}</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFFICULTY_COLOR[active.difficulty]}`}>
                {active.difficulty}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#d5b074]">{active.topic}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {active.companies.map((c) => (
                <span key={c} className={`rounded-full px-2 py-0.5 text-xs font-medium ${COMPANY_COLOR[c]}`}>{c}</span>
              ))}
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#f8f1e5]/90">{active.description}</p>

            {/* Examples */}
            <div className="mt-3 space-y-2">
              {active.examples.map((ex, i) => (
                <div key={i} className="rounded-xl bg-[#1f1d1a] p-3 font-mono text-xs leading-5">
                  <span className="text-[#d5b074]">Input: </span>
                  <span className="text-[#f8f1e5]/80">{ex.input}</span>
                  <br />
                  <span className="text-[#d5b074]">Output: </span>
                  <span className="text-[#f8f1e5]/80">{ex.output}</span>
                  {ex.explanation && (
                    <>
                      <br />
                      <span className="text-[#f8f1e5]/50">// {ex.explanation}</span>
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* Constraints */}
            <ul className="mt-3 space-y-1">
              {active.constraints.map((c) => (
                <li key={c} className="text-xs text-[#f8f1e5]/55 before:mr-1.5 before:content-['•']">{c}</li>
              ))}
            </ul>
          </article>

          {/* Hints / Approach toggle */}
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setShowHints((v) => !v)}
              className="rounded-full bg-[#d5b074] px-4 py-2 text-sm font-semibold text-[#2c2823] transition hover:brightness-110"
            >
              {showHints ? "Hide Hints" : "Show Hints"}
            </button>
            <button
              type="button"
              onClick={() => setShowApproach((v) => !v)}
              className="rounded-full border border-[#f2d8a7]/25 px-4 py-2 text-sm font-medium text-[#f2d8a7] transition hover:bg-[#2c2823]"
            >
              {showApproach ? "Hide Approach" : "Show Approach"}
            </button>
          </div>

          {showHints && (
            <div className="mt-3 rounded-2xl border border-[#f2d8a7]/20 bg-[#2f2a23] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f2d8a7]">Hints</p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-[#f8f1e5]/90">
                {active.hints.map((h) => <li key={h}>{h}</li>)}
              </ol>
            </div>
          )}

          {showApproach && (
            <div className="mt-3 rounded-2xl border border-[#f2d8a7]/20 bg-[#2f2a23] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f2d8a7]">Approach</p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-[#f8f1e5]/90">
                {active.approach.map((a) => <li key={a}>{a}</li>)}
              </ol>
            </div>
          )}
        </section>

        {/* Right panel — Java editor */}
        <section className="flex flex-col gap-3 rounded-3xl border border-black/15 bg-[#faf8f4] p-4 shadow-[0_14px_30px_rgba(51,42,24,0.18)] md:p-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-[#352d20]">Java Editor</h2>
              <span className="rounded-full bg-[#e8dfcf] px-2 py-0.5 text-xs font-medium text-[#352d20]">Local JDK</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#d5c7ad] bg-white px-4 py-2">
              <span className={`font-mono text-xl font-bold tabular-nums ${timeLeft === 0 ? "text-red-500" : timeLeft <= 300 ? "text-orange-500" : "text-[#352d20]"}`}>
                {formatTime(timeLeft)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                disabled={timeLeft === 0}
                className="rounded-full bg-[#352d20] px-3 py-1 text-xs font-semibold text-[#faf8f4] transition hover:brightness-110 disabled:opacity-40"
              >
                {timerRunning ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => { setTimeLeft(45 * 60); setTimerRunning(false); }}
                className="rounded-full border border-[#d5c7ad] px-3 py-1 text-xs font-medium text-[#352d20] transition hover:bg-[#e8dfcf]"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Code editor */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="h-[44vh] min-h-[260px] w-full resize-none rounded-2xl border border-[#d5c7ad] bg-[#1a1918] px-5 py-4 font-mono text-sm leading-6 text-[#e8e0d0] outline-none focus:border-[#b5a080]"
          />

          {/* Action bar */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={runCode}
              disabled={isRunning}
              className="flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50"
            >
              {isRunning ? (
                <>
                  <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Running...
                </>
              ) : (
                <>&#9654; Run</>
              )}
            </button>
            <button
              type="button"
              onClick={() => { setCode(JAVA_TEMPLATE); setOutput(""); }}
              className="rounded-full border border-[#d5c7ad] px-4 py-2 text-sm font-medium text-[#352d20] transition hover:bg-[#e8dfcf]"
            >
              Reset Code
            </button>
            <span className="ml-auto text-xs text-[#352d20]/40">Sandboxed · no secrets</span>
          </div>

          {/* Output */}
          <div className="min-h-[100px] flex-1 overflow-auto rounded-2xl border border-[#d5c7ad] bg-[#111010] px-5 py-3 font-mono text-sm leading-6">
            {output ? (
              <pre className={`whitespace-pre-wrap ${output.startsWith("──") ? "text-red-400" : "text-emerald-300"}`}>{output}</pre>
            ) : (
              <span className="text-[#f8f1e5]/25">{isRunning ? "Executing…" : "Output will appear here after you click Run."}</span>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
