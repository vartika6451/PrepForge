import type { DSAQuestion } from "../types";

export const DSA_QUESTIONS: DSAQuestion[] = [
  // Arrays and Hashing
  {
    id: "q-1",
    slug: "two-sum",
    title: "Two Sum",
    externalUrl: "https://leetcode.com/problems/two-sum/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Store complement (target - num) in a hash map to achieve single-pass O(N) lookup.",
    patternSlugs: ["hashing"],
    recommendedOrder: 1
  },
  {
    id: "q-2",
    slug: "contains-duplicate",
    title: "Contains Duplicate",
    externalUrl: "https://leetcode.com/problems/contains-duplicate/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Use a hash set to detect duplicate entries in O(N) time and O(N) space.",
    patternSlugs: ["hashing"],
    recommendedOrder: 2
  },
  {
    id: "q-3",
    slug: "valid-anagram",
    title: "Valid Anagram",
    externalUrl: "https://leetcode.com/problems/valid-anagram/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Compare character frequency tables or fixed 26-element integer arrays.",
    patternSlugs: ["hashing"],
    recommendedOrder: 3
  },
  {
    id: "q-4",
    slug: "group-anagrams",
    title: "Group Anagrams",
    externalUrl: "https://leetcode.com/problems/group-anagrams/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Sort individual words or hash 26-character frequency signatures as HashMap keys.",
    patternSlugs: ["hashing"],
    recommendedOrder: 4
  },
  {
    id: "q-5",
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    externalUrl: "https://leetcode.com/problems/top-k-frequent-elements/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Calculate frequency counts then use bucket sort by frequency index to avoid O(N log N) sorting.",
    patternSlugs: ["hashing", "heaps-and-priority-queues"],
    recommendedOrder: 5
  },
  {
    id: "q-6",
    slug: "product-of-array-except-self",
    title: "Product of Array Except Self",
    externalUrl: "https://leetcode.com/problems/product-of-array-except-self/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Accumulate prefix products in left pass and suffix products in right pass without division in O(1) extra space.",
    patternSlugs: ["prefix-sum", "arrays-and-strings"],
    recommendedOrder: 6
  },

  // Two Pointers
  {
    id: "q-7",
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    externalUrl: "https://leetcode.com/problems/valid-palindrome/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Advance left and right pointers while filtering out alphanumeric characters in-place.",
    patternSlugs: ["two-pointers"],
    recommendedOrder: 1
  },
  {
    id: "q-8",
    slug: "two-sum-ii-input-array-is-sorted",
    title: "Two Sum II - Input Array Is Sorted",
    externalUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "With sorted input, adjust left and right pointers based on whether sum is less or greater than target.",
    patternSlugs: ["two-pointers", "binary-search"],
    recommendedOrder: 2
  },
  {
    id: "q-9",
    slug: "3sum",
    title: "3Sum",
    externalUrl: "https://leetcode.com/problems/3sum/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Sort the array, fix the first element, and run two pointers on the remaining segment. Take care to skip duplicates.",
    patternSlugs: ["two-pointers"],
    recommendedOrder: 3
  },
  {
    id: "q-10",
    slug: "container-with-most-water",
    title: "Container With Most Water",
    externalUrl: "https://leetcode.com/problems/container-with-most-water/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Initialize bounds at opposite ends and greedily move the pointer with smaller height inward.",
    patternSlugs: ["two-pointers", "greedy-algorithms"],
    recommendedOrder: 4
  },
  {
    id: "q-11",
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    externalUrl: "https://leetcode.com/problems/trapping-rain-water/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Maintain running maxLeft and maxRight pointers converging inwards to compute trapped volume in O(1) space.",
    patternSlugs: ["two-pointers", "monotonic-stack"],
    recommendedOrder: 5
  },

  // Sliding Window
  {
    id: "q-12",
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    externalUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Track minimum buy price seen so far and calculate prospective profit on each incoming day.",
    patternSlugs: ["sliding-window"],
    recommendedOrder: 1
  },
  {
    id: "q-13",
    slug: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    externalUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Expand right pointer and maintain a hash map of last seen indices to jump left pointer forward past duplicates.",
    patternSlugs: ["sliding-window"],
    recommendedOrder: 2
  },
  {
    id: "q-14",
    slug: "longest-repeating-character-replacement",
    title: "Longest Repeating Character Replacement",
    externalUrl: "https://leetcode.com/problems/longest-repeating-character-replacement/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Window is valid if (windowLength - maxFrequency) <= k. Shrink left pointer only when invalid.",
    patternSlugs: ["sliding-window"],
    recommendedOrder: 3
  },
  {
    id: "q-15",
    slug: "permutation-in-string",
    title: "Permutation in String",
    externalUrl: "https://leetcode.com/problems/permutation-in-string/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Fixed-size sliding window of length s1 over s2 comparing character match counts in O(N).",
    patternSlugs: ["sliding-window", "hashing"],
    recommendedOrder: 4
  },
  {
    id: "q-16",
    slug: "minimum-window-substring",
    title: "Minimum Window Substring",
    externalUrl: "https://leetcode.com/problems/minimum-window-substring/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Expand right to satisfy all required character counts, then contract left to minimize window while preserving validity.",
    patternSlugs: ["sliding-window"],
    recommendedOrder: 5
  },

  // Fast and Slow Pointers
  {
    id: "q-17",
    slug: "linked-list-cycle",
    title: "Linked List Cycle",
    externalUrl: "https://leetcode.com/problems/linked-list-cycle/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Floyd's algorithm: slow advances 1 step, fast advances 2. Collision verifies cyclic reference.",
    patternSlugs: ["linked-lists"],
    recommendedOrder: 1
  },
  {
    id: "q-18",
    slug: "middle-of-the-linked-list",
    title: "Middle of the Linked List",
    externalUrl: "https://leetcode.com/problems/middle-of-the-linked-list/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "When fast pointer reaches the end, slow pointer is positioned exactly at midpoint.",
    patternSlugs: ["linked-lists"],
    recommendedOrder: 2
  },
  {
    id: "q-19",
    slug: "linked-list-cycle-ii",
    title: "Linked List Cycle II",
    externalUrl: "https://leetcode.com/problems/linked-list-cycle-ii/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Upon fast and slow collision, reset one pointer to head. Moving both at 1x speed meets at cycle entrance.",
    patternSlugs: ["linked-lists"],
    recommendedOrder: 3
  },
  {
    id: "q-20",
    slug: "find-the-duplicate-number",
    title: "Find the Duplicate Number",
    externalUrl: "https://leetcode.com/problems/find-the-duplicate-number/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Model array values as node pointers (i -> nums[i]) to identify cycle entry without modifying array in O(1) space.",
    patternSlugs: ["two-pointers", "binary-search"],
    recommendedOrder: 4
  },

  // Binary Search
  {
    id: "q-21",
    slug: "binary-search",
    title: "Binary Search",
    externalUrl: "https://leetcode.com/problems/binary-search/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Canonical O(log N) lookup template over sorted array checking mid against target.",
    patternSlugs: ["binary-search"],
    recommendedOrder: 1
  },
  {
    id: "q-22",
    slug: "search-a-2d-matrix",
    title: "Search a 2D Matrix",
    externalUrl: "https://leetcode.com/problems/search-a-2d-matrix/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Map flat index [0..M*N - 1] to matrix coordinates (row = mid / cols, col = mid % cols).",
    patternSlugs: ["binary-search"],
    recommendedOrder: 2
  },
  {
    id: "q-23",
    slug: "koko-eating-bananas",
    title: "Koko Eating Bananas",
    externalUrl: "https://leetcode.com/problems/koko-eating-bananas/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Binary search on answer speed range [1..max(piles)] verifying feasibility predicate in O(N log M).",
    patternSlugs: ["binary-search"],
    recommendedOrder: 3
  },
  {
    id: "q-24",
    slug: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    externalUrl: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Determine which half is uniformly sorted (left to mid vs mid to right) to decide which partition contains target.",
    patternSlugs: ["binary-search"],
    recommendedOrder: 4
  },
  {
    id: "q-25",
    slug: "find-minimum-in-rotated-sorted-array",
    title: "Find Minimum in Rotated Sorted Array",
    externalUrl: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Compare nums[mid] with nums[right] to determine whether inflection point is in left or right half.",
    patternSlugs: ["binary-search"],
    recommendedOrder: 5
  },

  // Linked Lists
  {
    id: "q-26",
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    externalUrl: "https://leetcode.com/problems/reverse-linked-list/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Standard iterative 3-pointer swap (prev, curr, nextTemp) in O(N) time and O(1) space.",
    patternSlugs: ["linked-lists", "recursion"],
    recommendedOrder: 1
  },
  {
    id: "q-27",
    slug: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    externalUrl: "https://leetcode.com/problems/merge-two-sorted-lists/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Create a dummy head node and iteratively attach the smaller node from either list.",
    patternSlugs: ["linked-lists"],
    recommendedOrder: 2
  },
  {
    id: "q-28",
    slug: "reorder-list",
    title: "Reorder List",
    externalUrl: "https://leetcode.com/problems/reorder-list/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Find middle using fast/slow pointers, reverse the second half, then interleave nodes alternate-style.",
    patternSlugs: ["linked-lists"],
    recommendedOrder: 3
  },
  {
    id: "q-29",
    slug: "remove-nth-node-from-end-of-list",
    title: "Remove Nth Node From End of List",
    externalUrl: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Advance fast pointer by N nodes, then step slow and fast concurrently until fast reaches tail.",
    patternSlugs: ["linked-lists", "two-pointers"],
    recommendedOrder: 4
  },
  {
    id: "q-30",
    slug: "merge-k-sorted-lists",
    title: "Merge k Sorted Lists",
    externalUrl: "https://leetcode.com/problems/merge-k-sorted-lists/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Repeatedly merge pairs of lists divide-and-conquer style or insert active heads into a Min-Heap.",
    patternSlugs: ["linked-lists"],
    recommendedOrder: 5
  },

  // Stacks and Queues
  {
    id: "q-31",
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    externalUrl: "https://leetcode.com/problems/valid-parentheses/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Push expected closing brackets onto stack and pop for matching validation in O(N).",
    patternSlugs: ["stacks"],
    recommendedOrder: 1
  },
  {
    id: "q-32",
    slug: "min-stack",
    title: "Min Stack",
    externalUrl: "https://leetcode.com/problems/min-stack/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Store pairs [val, currentMin] or maintain a parallel minStack to retrieve minimum in O(1).",
    patternSlugs: ["stacks"],
    recommendedOrder: 2
  },
  {
    id: "q-33",
    slug: "daily-temperatures",
    title: "Daily Temperatures",
    externalUrl: "https://leetcode.com/problems/daily-temperatures/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Monotonic decreasing stack storing indices. Pop and compute distance when a warmer temperature arrives.",
    patternSlugs: ["monotonic-stack", "stacks"],
    recommendedOrder: 3
  },
  {
    id: "q-34",
    slug: "evaluate-reverse-polish-notation",
    title: "Evaluate Reverse Polish Notation",
    externalUrl: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Operands pushed to stack; operators pop top two numbers and push calculated result back.",
    patternSlugs: ["stacks"],
    recommendedOrder: 4
  },
  {
    id: "q-35",
    slug: "largest-rectangle-in-histogram",
    title: "Largest Rectangle in Histogram",
    externalUrl: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Monotonic increasing stack. When height drops, pop and compute maximum rectangle area bounded by popped height.",
    patternSlugs: ["monotonic-stack", "stacks"],
    recommendedOrder: 5
  },

  // Intervals
  {
    id: "q-36",
    slug: "merge-intervals",
    title: "Merge Intervals",
    externalUrl: "https://leetcode.com/problems/merge-intervals/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Sort intervals by start time. Merge overlapping intervals where current start is <= previous end.",
    patternSlugs: ["arrays-and-strings"],
    recommendedOrder: 1
  },
  {
    id: "q-37",
    slug: "insert-interval",
    title: "Insert Interval",
    externalUrl: "https://leetcode.com/problems/insert-interval/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Insert into sorted list in 3 phases: non-overlapping left intervals, merged overlapping span, and remaining right intervals.",
    patternSlugs: ["arrays-and-strings"],
    recommendedOrder: 2
  },
  {
    id: "q-38",
    slug: "non-overlapping-intervals",
    title: "Non-overlapping Intervals",
    externalUrl: "https://leetcode.com/problems/non-overlapping-intervals/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Greedy scheduling: sort by end time and count how many intervals can fit without collision.",
    patternSlugs: ["greedy-algorithms"],
    recommendedOrder: 3
  },
  {
    id: "q-39",
    slug: "meeting-rooms-ii",
    title: "Meeting Rooms II",
    externalUrl: "https://leetcode.com/problems/meeting-rooms-ii/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Chronological sweep line with +1 for start times and -1 for end times, tracking peak concurrent meetings.",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 4
  },

  // Trees and BST
  {
    id: "q-40",
    slug: "invert-binary-tree",
    title: "Invert Binary Tree",
    externalUrl: "https://leetcode.com/problems/invert-binary-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Recursively swap left and right subtrees at each node in post-order or pre-order DFS.",
    patternSlugs: ["trees"],
    recommendedOrder: 1
  },
  {
    id: "q-41",
    slug: "maximum-depth-of-binary-tree",
    title: "Maximum Depth of Binary Tree",
    externalUrl: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "1 + max(dfs(node.left), dfs(node.right)) with null base case returning 0.",
    patternSlugs: ["trees"],
    recommendedOrder: 2
  },
  {
    id: "q-42",
    slug: "validate-binary-search-tree",
    title: "Validate Binary Search Tree",
    externalUrl: "https://leetcode.com/problems/validate-binary-search-tree/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Recursively enforce lower and upper bound ranges: validate(node, minBound, maxBound).",
    patternSlugs: ["binary-search-trees", "trees"],
    recommendedOrder: 3
  },
  {
    id: "q-43",
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    title: "Lowest Common Ancestor of a Binary Search Tree",
    externalUrl: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Leverage BST property: if both values are greater, branch right; if both smaller, branch left; otherwise current node is LCA.",
    patternSlugs: ["binary-search-trees"],
    recommendedOrder: 4
  },
  {
    id: "q-44",
    slug: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    externalUrl: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "BFS queue traversal capturing queue.length at the start of each level iteration.",
    patternSlugs: ["queues"],
    recommendedOrder: 5
  },

  // Graphs and Traversal
  {
    id: "q-45",
    slug: "number-of-islands",
    title: "Number of Islands",
    externalUrl: "https://leetcode.com/problems/number-of-islands/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Iterate grid and trigger DFS/BFS sink to mark connected land cells '0' upon encountering '1'.",
    patternSlugs: ["graphs", "matrices"],
    recommendedOrder: 1
  },
  {
    id: "q-46",
    slug: "clone-graph",
    title: "Clone Graph",
    externalUrl: "https://leetcode.com/problems/clone-graph/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "DFS/BFS with a HashMap mapping original nodes to cloned nodes to avoid cycles.",
    patternSlugs: ["graphs"],
    recommendedOrder: 2
  },
  {
    id: "q-47",
    slug: "pacific-atlantic-water-flow",
    title: "Pacific Atlantic Water Flow",
    externalUrl: "https://leetcode.com/problems/pacific-atlantic-water-flow/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Reverse BFS/DFS starting from ocean boundaries climbing uphill; intersection of visited sets is the solution.",
    patternSlugs: ["graphs"],
    recommendedOrder: 3
  },
  {
    id: "q-48",
    slug: "course-schedule",
    title: "Course Schedule",
    externalUrl: "https://leetcode.com/problems/course-schedule/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Detect cycles in directed graph using Kahn's in-degree queue or 3-state DFS coloring.",
    patternSlugs: ["graphs"],
    recommendedOrder: 4
  },

  // Dynamic Programming
  {
    id: "q-49",
    slug: "climbing-stairs",
    title: "Climbing Stairs",
    externalUrl: "https://leetcode.com/problems/climbing-stairs/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Fibonacci transition dp[i] = dp[i-1] + dp[i-2] solved with 2 rolling variables in O(1) space.",
    patternSlugs: ["dynamic-programming", "recursion"],
    recommendedOrder: 1
  },
  {
    id: "q-50",
    slug: "coin-change",
    title: "Coin Change",
    externalUrl: "https://leetcode.com/problems/coin-change/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Unbounded knapsack style: dp[a] = min(dp[a], 1 + dp[a - c]) initialized with infinity.",
    patternSlugs: ["dynamic-programming"],
    recommendedOrder: 2
  },
  {
    id: "q-51",
    slug: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    externalUrl: "https://leetcode.com/problems/longest-increasing-subsequence/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "O(N^2) dynamic programming or O(N log N) patience sorting with binary search.",
    patternSlugs: ["dynamic-programming", "binary-search"],
    recommendedOrder: 3
  },
  {
    id: "q-52",
    slug: "word-break",
    title: "Word Break",
    externalUrl: "https://leetcode.com/problems/word-break/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "1D boolean table where dp[i] is true if any prefix dp[j] is true and wordDict contains substring s[j..i].",
    patternSlugs: ["dynamic-programming"],
    recommendedOrder: 4
  },

  // Backtracking
  {
    id: "q-53",
    slug: "subsets",
    title: "Subsets",
    externalUrl: "https://leetcode.com/problems/subsets/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Generate power set recursively: at each index, decide whether to include or exclude the current element.",
    patternSlugs: ["backtracking"],
    recommendedOrder: 1
  },
  {
    id: "q-54",
    slug: "combination-sum",
    title: "Combination Sum",
    externalUrl: "https://leetcode.com/problems/combination-sum/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Elements may be used repeatedly: branch on including candidate (stay on same index) vs skipping to next.",
    patternSlugs: ["backtracking"],
    recommendedOrder: 2
  },
  {
    id: "q-55",
    slug: "permutations",
    title: "Permutations",
    externalUrl: "https://leetcode.com/problems/permutations/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Backtrack using a boolean visited array or in-place swapping to build length-N permutations in O(N!).",
    patternSlugs: ["backtracking"],
    recommendedOrder: 3
  },
  {
    id: "q-56",
    slug: "word-search",
    title: "Word Search",
    externalUrl: "https://leetcode.com/problems/word-search/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "2D matrix DFS backtracking: temporarily mask visited grid cell '#' and unmask upon return.",
    patternSlugs: ["matrices"],
    recommendedOrder: 4
  },

  // Tries
  {
    id: "q-57",
    slug: "implement-trie-prefix-tree",
    title: "Implement Trie (Prefix Tree)",
    externalUrl: "https://leetcode.com/problems/implement-trie-prefix-tree/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Implement insert, search, and startsWith using linked TrieNode objects with character children dictionaries.",
    patternSlugs: ["tries"],
    recommendedOrder: 1
  },
  {
    id: "q-58",
    slug: "design-add-and-search-words-data-structure",
    title: "Design Add and Search Words Data Structure",
    externalUrl: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Wildcard '.' triggers recursive DFS across all valid child branches in the Trie.",
    patternSlugs: ["tries"],
    recommendedOrder: 2
  },

  // Heaps
  {
    id: "q-59",
    slug: "kth-largest-element-in-an-array",
    title: "Kth Largest Element in an Array",
    externalUrl: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Maintain Min-Heap of size K. After all elements processed, heap root contains Kth largest element in O(N log K).",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 1
  },
  {
    id: "q-60",
    slug: "find-median-from-data-stream",
    title: "Find Median from Data Stream",
    externalUrl: "https://leetcode.com/problems/find-median-from-data-stream/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Balance two heaps: Max-Heap for lower numbers and Min-Heap for higher numbers, maintaining size difference <= 1.",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 2
  },

  // Greedy
  {
    id: "q-61",
    slug: "jump-game",
    title: "Jump Game",
    externalUrl: "https://leetcode.com/problems/jump-game/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Greedily track maximum reachable index seen so far in linear O(N) scan.",
    patternSlugs: ["greedy-algorithms"],
    recommendedOrder: 1
  },
  {
    id: "q-62",
    slug: "gas-station",
    title: "Gas Station",
    externalUrl: "https://leetcode.com/problems/gas-station/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "If total gas >= total cost, solution exists. If current tank drops below 0, reset candidate starting station to i + 1.",
    patternSlugs: ["greedy-algorithms"],
    recommendedOrder: 2
  },

  // Bit Manipulation
  {
    id: "q-63",
    slug: "single-number",
    title: "Single Number",
    externalUrl: "https://leetcode.com/problems/single-number/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "XOR all elements together; matching pairs cancel to 0 (a ^ a = 0), leaving the unique element.",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 1
  },
  {
    id: "q-64",
    slug: "number-of-1-bits",
    title: "Number of 1 Bits",
    externalUrl: "https://leetcode.com/problems/number-of-1-bits/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Brian Kernighan’s algorithm: n = n & (n - 1) clears lowest set bit in each iteration until n is 0.",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 2
  },
  {
    id: "q-65",
    slug: "counting-bits",
    title: "Counting Bits",
    externalUrl: "https://leetcode.com/problems/counting-bits/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "DP bit transition: dp[i] = dp[i >> 1] + (i & 1) calculates set bit counts for [0..n] in linear O(N).",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 3
  },

  // Union-Find
  {
    id: "q-66",
    slug: "number-of-provinces",
    title: "Number of Provinces",
    externalUrl: "https://leetcode.com/problems/number-of-provinces/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Disjoint set union by rank: start with N provinces and decrement count on each successful union.",
    patternSlugs: ["disjoint-set-union"],
    recommendedOrder: 1
  },
  {
    id: "q-67",
    slug: "redundant-connection",
    title: "Redundant Connection",
    externalUrl: "https://leetcode.com/problems/redundant-connection/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Iterate edges and attempt union: if find(u) == find(v), edge connects an already connected component and creates a cycle.",
    patternSlugs: ["disjoint-set-union"],
    recommendedOrder: 2
  },

  // Topological Sorting
  {
    id: "q-68",
    slug: "course-schedule-ii",
    title: "Course Schedule II",
    externalUrl: "https://leetcode.com/problems/course-schedule-ii/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Kahn's algorithm: enqueue nodes with in-degree 0; track processed order; return empty array if cycle detected.",
    patternSlugs: ["graphs"],
    recommendedOrder: 1
  },
  {
    id: "q-69",
    slug: "alien-dictionary",
    title: "Alien Dictionary",
    externalUrl: "https://leetcode.com/problems/alien-dictionary/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Compare adjacent words to extract character ordering edges, build DAG, and run topological sort.",
    patternSlugs: ["graphs"],
    recommendedOrder: 2
  },
  {
    id: "q-70",
    slug: "longest-common-prefix",
    title: "Longest Common Prefix",
    externalUrl: "https://leetcode.com/problems/longest-common-prefix/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Compare column by column against the first string and stop at the first mismatch or the end of the shortest word.",
    patternSlugs: ["arrays-and-strings"],
    recommendedOrder: 100
  },
  {
    id: "q-71",
    slug: "rotate-array",
    title: "Rotate Array",
    externalUrl: "https://leetcode.com/problems/rotate-array/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Reverse the whole array, then reverse the first k and the last n-k elements to rotate in O(1) extra space. Reduce k modulo n first.",
    patternSlugs: ["arrays-and-strings"],
    recommendedOrder: 101
  },
  {
    id: "q-72",
    slug: "move-zeroes",
    title: "Move Zeroes",
    externalUrl: "https://leetcode.com/problems/move-zeroes/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Keep a write index for the next non-zero slot and swap as the read index scans, which preserves relative order.",
    patternSlugs: ["two-pointers", "arrays-and-strings"],
    recommendedOrder: 102
  },
  {
    id: "q-73",
    slug: "merge-sorted-array",
    title: "Merge Sorted Array",
    externalUrl: "https://leetcode.com/problems/merge-sorted-array/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Fill from the back so the larger tail element is placed first and nothing unread is overwritten.",
    patternSlugs: ["arrays-and-strings"],
    recommendedOrder: 103
  },
  {
    id: "q-74",
    slug: "remove-duplicates-from-sorted-array",
    title: "Remove Duplicates from Sorted Array",
    externalUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Only a value different from the last kept one is copied to the write index. Sortedness makes duplicates adjacent.",
    patternSlugs: ["two-pointers"],
    recommendedOrder: 104
  },
  {
    id: "q-75",
    slug: "range-sum-query-immutable",
    title: "Range Sum Query - Immutable",
    externalUrl: "https://leetcode.com/problems/range-sum-query-immutable/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Build prefix sums once, then every range query is prefix[r+1] - prefix[l].",
    patternSlugs: ["prefix-sum"],
    recommendedOrder: 105
  },
  {
    id: "q-76",
    slug: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    externalUrl: "https://leetcode.com/problems/subarray-sum-equals-k/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Count how often each prefix sum has appeared. At each index add the count of (prefix - k). Seed the map with prefix 0.",
    patternSlugs: ["prefix-sum", "hashing"],
    recommendedOrder: 106
  },
  {
    id: "q-77",
    slug: "find-pivot-index",
    title: "Find Pivot Index",
    externalUrl: "https://leetcode.com/problems/find-pivot-index/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Compute the total once, then keep a left running sum. The pivot is where left equals total - left - current.",
    patternSlugs: ["prefix-sum"],
    recommendedOrder: 107
  },
  {
    id: "q-78",
    slug: "contiguous-array",
    title: "Contiguous Array",
    externalUrl: "https://leetcode.com/problems/contiguous-array/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Treat 0 as -1 so equal counts mean a zero-sum subarray. Store the first index of each prefix value in a map.",
    patternSlugs: ["prefix-sum"],
    recommendedOrder: 108
  },
  {
    id: "q-79",
    slug: "continuous-subarray-sum",
    title: "Continuous Subarray Sum",
    externalUrl: "https://leetcode.com/problems/continuous-subarray-sum/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Track the prefix sum modulo k and its first index. Seeing the same remainder at least two indices later means a valid subarray.",
    patternSlugs: ["prefix-sum"],
    recommendedOrder: 109
  },
  {
    id: "q-80",
    slug: "rotate-image",
    title: "Rotate Image",
    externalUrl: "https://leetcode.com/problems/rotate-image/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Transpose the matrix, then reverse each row to rotate 90 degrees clockwise in place.",
    patternSlugs: ["matrices"],
    recommendedOrder: 110
  },
  {
    id: "q-81",
    slug: "spiral-matrix",
    title: "Spiral Matrix",
    externalUrl: "https://leetcode.com/problems/spiral-matrix/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Maintain top, bottom, left, and right boundaries, walk each edge, then shrink the boundary. Re-check bounds between edges.",
    patternSlugs: ["matrices"],
    recommendedOrder: 111
  },
  {
    id: "q-82",
    slug: "set-matrix-zeroes",
    title: "Set Matrix Zeroes",
    externalUrl: "https://leetcode.com/problems/set-matrix-zeroes/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Use the first row and column as markers for which rows and columns to zero, and remember separately whether they need zeroing.",
    patternSlugs: ["matrices"],
    recommendedOrder: 112
  },
  {
    id: "q-83",
    slug: "valid-sudoku",
    title: "Valid Sudoku",
    externalUrl: "https://leetcode.com/problems/valid-sudoku/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Track seen digits per row, column, and 3x3 box with sets. The box index is (r / 3) * 3 + c / 3.",
    patternSlugs: ["matrices", "hashing"],
    recommendedOrder: 113
  },
  {
    id: "q-84",
    slug: "fibonacci-number",
    title: "Fibonacci Number",
    externalUrl: "https://leetcode.com/problems/fibonacci-number/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Write the recurrence and base cases first, then notice the repeated subcalls and replace them with memoization or two rolling variables.",
    patternSlugs: ["recursion"],
    recommendedOrder: 114
  },
  {
    id: "q-85",
    slug: "powx-n",
    title: "Pow(x, n)",
    externalUrl: "https://leetcode.com/problems/powx-n/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Square the base and halve the exponent each step so depth is log n. Handle negative exponents by inverting the base.",
    patternSlugs: ["recursion"],
    recommendedOrder: 115
  },
  {
    id: "q-86",
    slug: "generate-parentheses",
    title: "Generate Parentheses",
    externalUrl: "https://leetcode.com/problems/generate-parentheses/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Build the string recursively. Add an open bracket while opens remain, and a close bracket only when closes are fewer than opens.",
    patternSlugs: ["recursion", "backtracking"],
    recommendedOrder: 116
  },
  {
    id: "q-87",
    slug: "letter-combinations-of-a-phone-number",
    title: "Letter Combinations of a Phone Number",
    externalUrl: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Recurse digit by digit, trying each mapped letter. An empty input must return an empty list.",
    patternSlugs: ["backtracking", "recursion"],
    recommendedOrder: 117
  },
  {
    id: "q-88",
    slug: "implement-queue-using-stacks",
    title: "Implement Queue using Stacks",
    externalUrl: "https://leetcode.com/problems/implement-queue-using-stacks/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Push onto an input stack and move items to an output stack only when the output stack is empty, which gives amortized O(1).",
    patternSlugs: ["queues", "stacks"],
    recommendedOrder: 118
  },
  {
    id: "q-89",
    slug: "implement-stack-using-queues",
    title: "Implement Stack using Queues",
    externalUrl: "https://leetcode.com/problems/implement-stack-using-queues/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "After each push, rotate the queue so the new element sits at the front. Pop and top then read from the front.",
    patternSlugs: ["queues", "stacks"],
    recommendedOrder: 119
  },
  {
    id: "q-90",
    slug: "number-of-recent-calls",
    title: "Number of Recent Calls",
    externalUrl: "https://leetcode.com/problems/number-of-recent-calls/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Append each timestamp and pop from the front while it is older than the window. The queue size is the answer.",
    patternSlugs: ["queues"],
    recommendedOrder: 120
  },
  {
    id: "q-91",
    slug: "design-circular-queue",
    title: "Design Circular Queue",
    externalUrl: "https://leetcode.com/problems/design-circular-queue/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Use a fixed array with head and size, and compute positions with modulo. Track size explicitly to tell full from empty.",
    patternSlugs: ["queues"],
    recommendedOrder: 121
  },
  {
    id: "q-92",
    slug: "next-greater-element-i",
    title: "Next Greater Element I",
    externalUrl: "https://leetcode.com/problems/next-greater-element-i/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Scan the second array with a decreasing stack and record the next greater value for each number in a map, then look up the first array.",
    patternSlugs: ["monotonic-stack", "stacks"],
    recommendedOrder: 122
  },
  {
    id: "q-93",
    slug: "online-stock-span",
    title: "Online Stock Span",
    externalUrl: "https://leetcode.com/problems/online-stock-span/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Keep a stack of (price, span). Pop while the top price is not greater and add its span to the current one.",
    patternSlugs: ["monotonic-stack"],
    recommendedOrder: 123
  },
  {
    id: "q-94",
    slug: "next-greater-element-ii",
    title: "Next Greater Element II",
    externalUrl: "https://leetcode.com/problems/next-greater-element-ii/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Loop over indices twice (i modulo n) with a decreasing stack of indices so wrap-around neighbors are found.",
    patternSlugs: ["monotonic-stack"],
    recommendedOrder: 124
  },
  {
    id: "q-95",
    slug: "sliding-window-maximum",
    title: "Sliding Window Maximum",
    externalUrl: "https://leetcode.com/problems/sliding-window-maximum/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Keep a deque of indices whose values decrease. Drop expired indices from the front and smaller values from the back.",
    patternSlugs: ["sliding-window", "queues", "monotonic-stack"],
    recommendedOrder: 125
  },
  {
    id: "q-96",
    slug: "search-in-a-binary-search-tree",
    title: "Search in a Binary Search Tree",
    externalUrl: "https://leetcode.com/problems/search-in-a-binary-search-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Compare with the node value and go left or right. Each step discards half of the remaining ordered tree if it is balanced.",
    patternSlugs: ["binary-search-trees"],
    recommendedOrder: 126
  },
  {
    id: "q-97",
    slug: "kth-smallest-element-in-a-bst",
    title: "Kth Smallest Element in a BST",
    externalUrl: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "An inorder traversal visits values in sorted order. Stop when the kth node is visited.",
    patternSlugs: ["binary-search-trees"],
    recommendedOrder: 127
  },
  {
    id: "q-98",
    slug: "convert-sorted-array-to-binary-search-tree",
    title: "Convert Sorted Array to Binary Search Tree",
    externalUrl: "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Choose the middle element as root and recurse on the two halves to keep the tree height balanced.",
    patternSlugs: ["binary-search-trees"],
    recommendedOrder: 128
  },
  {
    id: "q-99",
    slug: "insert-into-a-binary-search-tree",
    title: "Insert into a Binary Search Tree",
    externalUrl: "https://leetcode.com/problems/insert-into-a-binary-search-tree/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Walk down using the ordering rule until you reach a null child, then attach the new node there.",
    patternSlugs: ["binary-search-trees"],
    recommendedOrder: 129
  },
  {
    id: "q-100",
    slug: "delete-node-in-a-bst",
    title: "Delete Node in a BST",
    externalUrl: "https://leetcode.com/problems/delete-node-in-a-bst/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Handle zero or one child by returning the other child. With two children, copy the inorder successor value and delete it from the right subtree.",
    patternSlugs: ["binary-search-trees"],
    recommendedOrder: 130
  },
  {
    id: "q-101",
    slug: "same-tree",
    title: "Same Tree",
    externalUrl: "https://leetcode.com/problems/same-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Recurse on both trees together. They match when both are null, or values match and both subtrees match.",
    patternSlugs: ["trees", "recursion"],
    recommendedOrder: 131
  },
  {
    id: "q-102",
    slug: "subtree-of-another-tree",
    title: "Subtree of Another Tree",
    externalUrl: "https://leetcode.com/problems/subtree-of-another-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "At each node of the main tree test whether the two trees are identical using a same-tree helper.",
    patternSlugs: ["trees"],
    recommendedOrder: 132
  },
  {
    id: "q-103",
    slug: "diameter-of-binary-tree",
    title: "Diameter of Binary Tree",
    externalUrl: "https://leetcode.com/problems/diameter-of-binary-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Return height from each node while updating a global best with left height plus right height.",
    patternSlugs: ["trees"],
    recommendedOrder: 133
  },
  {
    id: "q-104",
    slug: "balanced-binary-tree",
    title: "Balanced Binary Tree",
    externalUrl: "https://leetcode.com/problems/balanced-binary-tree/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Compute heights bottom-up and return a sentinel such as -1 as soon as a subtree is unbalanced, avoiding repeated height calls.",
    patternSlugs: ["trees"],
    recommendedOrder: 134
  },
  {
    id: "q-105",
    slug: "binary-tree-maximum-path-sum",
    title: "Binary Tree Maximum Path Sum",
    externalUrl: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Return the best downward path from each node, ignoring negative contributions, and update a global answer with the path that bends at the node.",
    patternSlugs: ["trees"],
    recommendedOrder: 135
  },
  {
    id: "q-106",
    slug: "binary-tree-right-side-view",
    title: "Binary Tree Right Side View",
    externalUrl: "https://leetcode.com/problems/binary-tree-right-side-view/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Do a level-order traversal and record the last node of each level.",
    patternSlugs: ["queues"],
    recommendedOrder: 136
  },
  {
    id: "q-107",
    slug: "rotting-oranges",
    title: "Rotting Oranges",
    externalUrl: "https://leetcode.com/problems/rotting-oranges/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Start BFS from all rotten oranges at once. The number of levels processed is the elapsed minutes. Check for leftover fresh oranges.",
    patternSlugs: ["graphs", "matrices", "queues"],
    recommendedOrder: 137
  },
  {
    id: "q-108",
    slug: "max-area-of-island",
    title: "Max Area of Island",
    externalUrl: "https://leetcode.com/problems/max-area-of-island/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Run DFS from each unvisited land cell, mark cells visited, and return the size of each component.",
    patternSlugs: ["graphs"],
    recommendedOrder: 138
  },
  {
    id: "q-109",
    slug: "find-if-path-exists-in-graph",
    title: "Find if Path Exists in Graph",
    externalUrl: "https://leetcode.com/problems/find-if-path-exists-in-graph/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Build an adjacency list and traverse from the source with BFS or DFS, or union all edges and compare roots.",
    patternSlugs: ["disjoint-set-union"],
    recommendedOrder: 139
  },
  {
    id: "q-110",
    slug: "all-paths-from-source-to-target",
    title: "All Paths From Source to Target",
    externalUrl: "https://leetcode.com/problems/all-paths-from-source-to-target/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "DFS with a path list. The graph is a DAG, so no visited set is needed. Copy the path when the target is reached.",
    patternSlugs: ["graphs"],
    recommendedOrder: 140
  },
  {
    id: "q-111",
    slug: "house-robber",
    title: "House Robber",
    externalUrl: "https://leetcode.com/problems/house-robber/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "At each house, the best is max(skip, take + best two houses back). Two rolling variables are enough.",
    patternSlugs: ["dynamic-programming"],
    recommendedOrder: 141
  },
  {
    id: "q-112",
    slug: "unique-paths",
    title: "Unique Paths",
    externalUrl: "https://leetcode.com/problems/unique-paths/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Each cell equals the sum of the cell above and the cell to the left. A single row of state is enough.",
    patternSlugs: ["dynamic-programming"],
    recommendedOrder: 142
  },
  {
    id: "q-113",
    slug: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    externalUrl: "https://leetcode.com/problems/longest-common-subsequence/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Use a 2D table over prefixes. Equal characters extend the diagonal value, otherwise take the max of left and up.",
    patternSlugs: ["dynamic-programming"],
    recommendedOrder: 143
  },
  {
    id: "q-114",
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    externalUrl: "https://leetcode.com/problems/maximum-subarray/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Keep the best sum ending here: restart when the running sum becomes negative. Track the global maximum.",
    patternSlugs: ["greedy-algorithms", "arrays-and-strings"],
    recommendedOrder: 144
  },
  {
    id: "q-115",
    slug: "assign-cookies",
    title: "Assign Cookies",
    externalUrl: "https://leetcode.com/problems/assign-cookies/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Sort both lists and give each child the smallest cookie that satisfies them.",
    patternSlugs: ["greedy-algorithms"],
    recommendedOrder: 145
  },
  {
    id: "q-116",
    slug: "partition-labels",
    title: "Partition Labels",
    externalUrl: "https://leetcode.com/problems/partition-labels/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Record each letter's last index, then extend the current partition end as you scan and cut when the index reaches it.",
    patternSlugs: ["greedy-algorithms"],
    recommendedOrder: 146
  },
  {
    id: "q-117",
    slug: "jump-game-ii",
    title: "Jump Game II",
    externalUrl: "https://leetcode.com/problems/jump-game-ii/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Track the farthest reachable index within the current jump range and count a jump each time you pass the range end.",
    patternSlugs: ["greedy-algorithms"],
    recommendedOrder: 147
  },
  {
    id: "q-118",
    slug: "last-stone-weight",
    title: "Last Stone Weight",
    externalUrl: "https://leetcode.com/problems/last-stone-weight/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Use a max heap, repeatedly smash the two heaviest stones, and push back any remainder.",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 148
  },
  {
    id: "q-119",
    slug: "k-closest-points-to-origin",
    title: "K Closest Points to Origin",
    externalUrl: "https://leetcode.com/problems/k-closest-points-to-origin/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Keep a max heap of size k keyed by squared distance, so the farthest of the k is evicted.",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 149
  },
  {
    id: "q-120",
    slug: "kth-largest-element-in-a-stream",
    title: "Kth Largest Element in a Stream",
    externalUrl: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Keep a min heap of size k. Its top is always the kth largest value.",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 150
  },
  {
    id: "q-121",
    slug: "task-scheduler",
    title: "Task Scheduler",
    externalUrl: "https://leetcode.com/problems/task-scheduler/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Greedy on the most frequent task. A max heap with a cooldown queue works, or compute idle slots from the highest frequency.",
    patternSlugs: ["heaps-and-priority-queues"],
    recommendedOrder: 151
  },
  {
    id: "q-122",
    slug: "word-search-ii",
    title: "Word Search II",
    externalUrl: "https://leetcode.com/problems/word-search-ii/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Insert all words into a trie and DFS the board once, following trie edges and pruning branches with no remaining words.",
    patternSlugs: ["tries"],
    recommendedOrder: 152
  },
  {
    id: "q-123",
    slug: "replace-words",
    title: "Replace Words",
    externalUrl: "https://leetcode.com/problems/replace-words/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Insert all roots into a trie and replace each word with the shortest root found while walking its characters.",
    patternSlugs: ["tries"],
    recommendedOrder: 153
  },
  {
    id: "q-124",
    slug: "map-sum-pairs",
    title: "Map Sum Pairs",
    externalUrl: "https://leetcode.com/problems/map-sum-pairs/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Store a value at each word end in a trie. A prefix sum is a DFS over the subtree, or keep a running total per node.",
    patternSlugs: ["tries"],
    recommendedOrder: 154
  },
  {
    id: "q-125",
    slug: "reverse-bits",
    title: "Reverse Bits",
    externalUrl: "https://leetcode.com/problems/reverse-bits/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "Shift the result left and push in the lowest bit of the input, 32 times.",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 155
  },
  {
    id: "q-126",
    slug: "missing-number",
    title: "Missing Number",
    externalUrl: "https://leetcode.com/problems/missing-number/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "XOR every index and every value together. All pairs cancel and the missing number remains.",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 156
  },
  {
    id: "q-127",
    slug: "sum-of-two-integers",
    title: "Sum of Two Integers",
    externalUrl: "https://leetcode.com/problems/sum-of-two-integers/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "XOR gives the sum without carry and AND shifted left gives the carry. Repeat until the carry is zero.",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 157
  },
  {
    id: "q-128",
    slug: "power-of-two",
    title: "Power of Two",
    externalUrl: "https://leetcode.com/problems/power-of-two/",
    platform: "LeetCode",
    difficulty: "Easy",
    editorialNote: "A positive power of two has exactly one set bit, so n & (n - 1) equals zero.",
    patternSlugs: ["bit-manipulation"],
    recommendedOrder: 158
  },
  {
    id: "q-129",
    slug: "accounts-merge",
    title: "Accounts Merge",
    externalUrl: "https://leetcode.com/problems/accounts-merge/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Union accounts that share an email, then group emails by root and sort each group.",
    patternSlugs: ["disjoint-set-union"],
    recommendedOrder: 159
  },
  {
    id: "q-130",
    slug: "most-stones-removed-with-same-row-or-column",
    title: "Most Stones Removed with Same Row or Column",
    externalUrl: "https://leetcode.com/problems/most-stones-removed-with-same-row-or-column/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Union each stone's row and column. The answer is stones minus the number of connected components.",
    patternSlugs: ["disjoint-set-union"],
    recommendedOrder: 160
  },
  {
    id: "q-131",
    slug: "satisfiability-of-equality-equations",
    title: "Satisfiability of Equality Equations",
    externalUrl: "https://leetcode.com/problems/satisfiability-of-equality-equations/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Union variables for every == equation first, then check that no != equation joins two variables in the same set.",
    patternSlugs: ["disjoint-set-union"],
    recommendedOrder: 161
  },
  {
    id: "q-132",
    slug: "combination-sum-ii",
    title: "Combination Sum II",
    externalUrl: "https://leetcode.com/problems/combination-sum-ii/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "Sort, recurse with an index, and skip equal values at the same depth so each combination appears once.",
    patternSlugs: ["backtracking"],
    recommendedOrder: 162
  },
  {
    id: "q-133",
    slug: "palindrome-partitioning",
    title: "Palindrome Partitioning",
    externalUrl: "https://leetcode.com/problems/palindrome-partitioning/",
    platform: "LeetCode",
    difficulty: "Medium",
    editorialNote: "At each start index try every palindromic prefix, recurse on the rest, and backtrack. Precompute palindromes to speed up checks.",
    patternSlugs: ["backtracking"],
    recommendedOrder: 163
  },
  {
    id: "q-134",
    slug: "n-queens",
    title: "N-Queens",
    externalUrl: "https://leetcode.com/problems/n-queens/",
    platform: "LeetCode",
    difficulty: "Hard",
    editorialNote: "Place one queen per row, tracking used columns and both diagonals in sets to prune conflicting placements.",
    patternSlugs: ["backtracking"],
    recommendedOrder: 164
  }
];
