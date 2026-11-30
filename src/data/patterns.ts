import type { Pattern } from "../types";

// 22 pattern categories. Legacy slugs from the earlier 18-pattern layout are mapped
// to their new home in LEGACY_PATTERN_SLUGS so old links and bookmarks keep working.
export const PATTERNS: Pattern[] = [
  {
    id: "pat-1",
    slug: "arrays-and-strings",
    name: "Arrays and Strings",
    category: "Core Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 1,
    description:
      "Work directly on contiguous sequences: index arithmetic, in-place edits, and single or double passes over arrays and strings before reaching for heavier structures.",
    recognitionHints: [
      "Input is an array or string and the answer is a value, an index, or a rewritten sequence",
      "Statement asks for in-place changes, merging sorted inputs, or a constant extra space solution",
      "Sorting the input first turns the problem into a linear scan (for example interval merging)",
      "Brute force compares every pair and needs a smarter traversal order"
    ],
    whenToUse: [
      "The input is a plain array or string and no special structure is named",
      "You can solve it with one or two linear passes and a few variables",
      "Interval or range inputs that become simple after sorting by start"
    ],
    importantConcepts: [
      "Index arithmetic and bounds",
      "In-place overwrite with a read and a write index",
      "Sorting as preprocessing",
      "Stable versus unstable ordering of equal elements"
    ],
    commonApproaches: [
      "Single pass with a running value (max, min, count) updated per element",
      "Sort first, then scan neighbors to merge or compare",
      "Write pointer that overwrites the array in place while a read pointer scans",
      "Iterate from the back when writing forward would overwrite unread data"
    ],
    commonMistakes: [
      "Off-by-one errors on the first and last index",
      "Mutating the array while still reading the values you overwrote",
      "Ignoring empty input, a single element, or all-equal elements"
    ],
    tags: ["Array", "String", "In-Place", "Sorting"]
  },
  {
    id: "pat-2",
    slug: "sliding-window",
    name: "Sliding Window",
    category: "Core Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 2,
    description:
      "Maintain a dynamic or fixed sub-range window over sequential data to compute contiguous sub-array sums, unique substring counts, or bounding criteria.",
    recognitionHints: [
      "Problem asks for the longest/shortest contiguous substring or subarray meeting a condition",
      "Targeting contiguous elements of a fixed size K (e.g., maximum sum subarray of size K)",
      "Tracking characters, frequencies, or values within an active running range"
    ],
    whenToUse: [
      "You need the best contiguous subarray or substring under a constraint",
      "The constraint is monotonic: growing the window only makes it harder to satisfy (or easier), never both",
      "A fixed size k window moves across the input"
    ],
    importantConcepts: [
      "Window invariant (what must stay true inside [left, right])",
      "Expand right, shrink left while invalid",
      "Fixed versus variable window size",
      "Frequency map or counter stored for the window"
    ],
    commonApproaches: [
      "Fixed-size window: expand right until size K, then slide both left and right simultaneously",
      "Dynamic window: expand right until invalid, then shrink left until valid again (or vice versa)",
      "Track window state using a frequency map or accumulator variable"
    ],
    commonMistakes: [
      "Using sliding window on arrays with negative numbers for sum constraints (use prefix sum with hash map instead)",
      "Not updating window state properly when incrementing the left pointer",
      "Off-by-one errors when calculating window size (right - left + 1)"
    ],
    tags: ["Subarrays", "Substrings", "Contiguous", "Dynamic Window"]
  },
  {
    id: "pat-3",
    slug: "two-pointers",
    name: "Two Pointers",
    category: "Core Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 3,
    description:
      "Traverse linear collections from opposite ends or at synchronized speeds to search pairs, partition in-place, or evaluate symmetry in O(N) time and O(1) space.",
    recognitionHints: [
      "Input array or string is sorted, or sorting beforehand is permissible",
      "Searching for two or three elements satisfying an equation (e.g., target sum)",
      "In-place array manipulation without allocating auxiliary buffers",
      "Palindrome string verification or bidirectional scanning"
    ],
    whenToUse: [
      "The array is sorted, or sorting it keeps the answer unchanged",
      "You need a pair or triple that meets a target or condition",
      "You must partition or compact an array in place with O(1) extra space"
    ],
    importantConcepts: [
      "Opposite-end pointers shrinking the search space",
      "Same-direction read and write pointers",
      "Why moving one pointer never skips a valid answer",
      "Fast and slow pointers for cycle and midpoint problems on lists and arrays"
    ],
    commonApproaches: [
      "Left and Right pointers moving towards each other based on comparison conditions",
      "Left and Right pointers initialized at opposite ends to squeeze the search boundary",
      "Fast and slow pointers for partitioning (e.g., Dutch National Flag or partition logic)"
    ],
    commonMistakes: [
      "Incorrect while loop termination (left < right vs left <= right)",
      "Infinite loops from missing pointer increment/decrement on conditional branches",
      "Failing to skip duplicate values when enumerating all unique pairs/triplets"
    ],
    tags: ["Sorted Arrays", "Bidirectional", "In-Place", "O(1) Space"]
  },
  {
    id: "pat-4",
    slug: "prefix-sum",
    name: "Prefix Sum",
    category: "Core Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 4,
    description:
      "Precompute running totals so any range sum becomes a subtraction. Combined with a hash map, prefix sums count or find subarrays with a target sum in one pass.",
    recognitionHints: [
      "Many range sum queries over the same unchanging array",
      "Count or find subarrays whose sum equals, or is a multiple of, a target",
      "Balance problems that can be turned into a running total of +1 and -1",
      "Brute force recomputes the sum of every subarray"
    ],
    whenToUse: [
      "Repeated range sum queries on a static array",
      "Counting subarrays with a sum or remainder condition",
      "Negative numbers rule out a sliding window"
    ],
    importantConcepts: [
      "prefix[i] definition and one-based offset",
      "Subarray sum as the difference of two prefixes",
      "Prefix value to first-index or count map",
      "Suffix products and difference arrays as variants"
    ],
    commonApproaches: [
      "Build prefix[i] = sum of the first i elements, then answer range sums as prefix[r+1] - prefix[l]",
      "Store each prefix value (or its remainder) in a hash map and look up the complement",
      "Prefix and suffix passes that combine for answers like all-except-self",
      "Difference array for many range updates followed by one read pass"
    ],
    commonMistakes: [
      "Forgetting to seed the map with prefix 0 (empty prefix) so subarrays starting at index 0 are missed",
      "Off-by-one between prefix indices and array indices",
      "Negative remainders when the problem uses modulo"
    ],
    tags: ["Prefix Sum", "Running Total", "Hash Map", "Subarray"]
  },
  {
    id: "pat-5",
    slug: "hashing",
    name: "Hashing",
    category: "Core Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 5,
    description:
      "Leverage contiguous memory arrays and constant-time average hash lookups to track frequencies, detect duplicates, and achieve O(1) membership checks.",
    recognitionHints: [
      "Problem requires verifying frequency counts, anagrams, or duplicates",
      "Finding pairs or complements summing to a target value (e.g., Target - x)",
      "When brute force involves nested O(N^2) searches over unsorted elements",
      "Trade space for time to achieve linear O(N) runtime"
    ],
    whenToUse: [
      "You need constant-time lookups of seen values, counts, or complements",
      "Grouping items by a canonical key (sorted letters, signature)",
      "Detecting duplicates or checking membership repeatedly"
    ],
    importantConcepts: [
      "Hash set versus hash map",
      "Frequency counters",
      "Choosing a canonical key for grouping",
      "Average O(1) lookup versus worst-case collisions"
    ],
    commonApproaches: [
      "Use HashSets for instant existence checks and deduplication",
      "Use HashMaps (frequency counters) to pair keys with occurrences",
      "Prefix Hash/Array for cumulative totals and sub-array condition checks",
      "Bucket sorting for frequency-bounded collections"
    ],
    commonMistakes: [
      "Forgetting hash collision implications or non-primitive object hashing keys",
      "Excessive memory allocation inside tight loops",
      "Failing to consider duplicate numbers when mapping indices"
    ],
    tags: ["Hash Table", "Frequency Counter", "Lookup", "Linear Scan"]
  },
  {
    id: "pat-6",
    slug: "binary-search",
    name: "Binary Search",
    category: "Core Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 6,
    description:
      "Repeatedly divide search ranges in half to achieve logarithmic O(log N) lookup in sorted domains, rotated arrays, or monotonic answer spaces.",
    recognitionHints: [
      "Input is sorted, partially sorted (rotated), or possesses monotonic behavior",
      "Finding the first or last occurrence of a condition",
      "Optimization problems where you can verify a feasibility predicate (Binary Search on Answer Space)"
    ],
    whenToUse: [
      "The input is sorted or rotated sorted",
      "Answer lies in a numeric range and feasibility is monotonic (binary search on the answer)",
      "You need O(log N) and linear scanning is too slow"
    ],
    importantConcepts: [
      "Loop invariant for lo and hi",
      "Lower bound versus upper bound",
      "Binary search on the answer with a feasibility check",
      "Avoiding overflow when computing the midpoint"
    ],
    commonApproaches: [
      "Standard iterative template with mid = left + Math.floor((right - left) / 2) to prevent overflow",
      "Left-bound search: narrow right when predicate is satisfied",
      "Binary search on answer range [min_possible, max_possible] paired with a greedy checker function"
    ],
    commonMistakes: [
      "Integer overflow from (left + right) / 2 in non-JS languages or large bigints",
      "Infinite loop when updating pointers (e.g., using left = mid instead of left = mid + 1)",
      "Incorrect boundary check (left <= right vs left < right)"
    ],
    tags: ["Logarithmic", "Divide & Conquer", "Rotated Array", "Optimization"]
  },
  {
    id: "pat-7",
    slug: "matrices",
    name: "Matrices",
    category: "Core Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 7,
    description:
      "Grid problems: traverse rows and columns in a given order, transform in place, or treat cells as nodes of an implicit graph.",
    recognitionHints: [
      "Input is a 2D grid and the statement mentions rows, columns, layers, or neighbors",
      "Rotate, spiral, or transpose style transformations",
      "Cells connect to up, down, left, right (and sometimes diagonals)",
      "Row and column constraints such as sudoku or zero propagation"
    ],
    whenToUse: [
      "Any 2D array input",
      "Transformations that must run in O(1) extra space",
      "Grid search that can be recast as BFS or DFS"
    ],
    importantConcepts: [
      "Row-major indexing",
      "Direction arrays and bounds checks",
      "In-place layer rotation",
      "Cell-to-node mapping for graph traversal"
    ],
    commonApproaches: [
      "Direction arrays (dr, dc) for four or eight neighbors",
      "Boundary shrinking (top, bottom, left, right) for spiral order",
      "Transpose then reverse rows for rotation",
      "Reuse the first row and column as markers to get O(1) extra space"
    ],
    commonMistakes: [
      "Mixing up row and column order when indexing grid[r][c]",
      "Missing bounds checks before reading a neighbor",
      "Updating cells in place while later cells still need their original values"
    ],
    tags: ["Grid", "Traversal", "In-Place", "2D Array"]
  },
  {
    id: "pat-8",
    slug: "bit-manipulation",
    name: "Bit Manipulation",
    category: "Core Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 8,
    description:
      "Manipulate individual binary bits using AND, OR, XOR, NOT, and shift operators for constant time arithmetic, masking, and parity checks.",
    recognitionHints: [
      "Problems involving binary representations, counting set bits (Hamming weight)",
      "Finding unique numbers where others appear twice (XOR cancels duplicates)",
      "Subset generation using bitmasks (2^N states mapped to integers)"
    ],
    whenToUse: [
      "Values are used as flags or sets of small size",
      "The problem asks for O(1) extra space and pairs cancel out (XOR)",
      "Powers of two or binary representation appear in the statement"
    ],
    importantConcepts: [
      "AND, OR, XOR, NOT, and shifts",
      "x & (x - 1) clears the lowest set bit",
      "XOR of equal values is zero",
      "Signed versus unsigned shifts in the chosen language"
    ],
    commonApproaches: [
      "XOR properties: x ^ x = 0 and x ^ 0 = x",
      "Brian Kernighan’s algorithm: n & (n - 1) clears the lowest set bit in O(1)",
      "Bitmasking: (1 << i) sets or inspects the i-th bit"
    ],
    commonMistakes: [
      "Operator precedence: bitwise operators have lower precedence than arithmetic/comparison operators",
      "Signed 32-bit integer overflow in JavaScript bitwise operations (which treat numbers as 32-bit signed integers)",
      "Shifting beyond word width (e.g., 1 << 32 in 32-bit architectures)"
    ],
    tags: ["Bitmask", "XOR", "Binary", "Low-Level"]
  },
  {
    id: "pat-9",
    slug: "recursion",
    name: "Recursion",
    category: "Core Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 9,
    description:
      "Solve a problem by reducing it to smaller copies of itself, with a clear base case and a recurrence you can reason about before coding.",
    recognitionHints: [
      "Problem is defined in terms of a smaller version of itself",
      "Structure is naturally nested (trees, parentheses, subsets)",
      "You can state the answer for the smallest input directly",
      "Repeated subcalls hint that memoization will help later"
    ],
    whenToUse: [
      "The definition of the answer refers to itself on smaller input",
      "Tree-shaped or nested data",
      "Before moving to backtracking or dynamic programming"
    ],
    importantConcepts: [
      "Base case and recurrence",
      "Call stack depth and space cost",
      "Divide and conquer",
      "Memoization as the bridge to dynamic programming"
    ],
    commonApproaches: [
      "Write the base case first, then the smaller-call combination step",
      "Divide in halves (fast power) to cut depth to log N",
      "Pass state down as parameters and return results up",
      "Add a memo table when the same arguments repeat"
    ],
    commonMistakes: [
      "Missing or unreachable base case that causes infinite recursion",
      "Recomputing overlapping subproblems exponentially",
      "Forgetting the recursion depth limit on large inputs"
    ],
    tags: ["Recursion", "Base Case", "Divide and Conquer", "Call Stack"]
  },
  {
    id: "pat-10",
    slug: "backtracking",
    name: "Backtracking",
    category: "Advanced Techniques",
    difficultyLevel: "Advanced",
    sortOrder: 10,
    description:
      "Systematically explore combinatorial solution spaces, building candidate answers incrementally and pruning branches that violate constraints.",
    recognitionHints: [
      "Generating all permutations, combinations, subsets, or valid partitions",
      "Constraint satisfaction puzzles like N-Queens, Sudoku solver, or Word Search",
      "Exhaustive decision tree exploration where partial solutions can be pruned early"
    ],
    whenToUse: [
      "You must enumerate subsets, permutations, or combinations",
      "Constraints let you abandon a partial solution early",
      "Count or list all valid configurations (boards, partitions)"
    ],
    importantConcepts: [
      "Choose, explore, un-choose",
      "Pruning invalid branches early",
      "Used-array or index to avoid duplicates",
      "Sorting plus skipping equal neighbors for duplicate-free results"
    ],
    commonApproaches: [
      "Recursive decision function: choose -> explore -> un-choose (undo action)",
      "Pass candidate path and index to avoid duplicate combinations",
      "Pruning conditions to terminate branches early before recursive descent"
    ],
    commonMistakes: [
      "Pushing the mutable array reference to the result without making a deep copy / slice",
      "Forgetting to undo the choice state during the backtrack step",
      "Not sorting input first when handling duplicate elements in subsets/permutations"
    ],
    tags: ["Combinations", "Permutations", "Subsets", "Pruning"]
  },
  {
    id: "pat-11",
    slug: "linked-lists",
    name: "Linked Lists",
    category: "Data Structure Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 11,
    description:
      "Manipulate non-contiguous node references, reverse chains, reorder segments, and merge sequences in-place with dummy head pointers.",
    recognitionHints: [
      "Sequences where in-place re-linking is required without allocating new nodes",
      "Reversing all or part of a linked chain",
      "Merging multiple sorted linked lists or rearranging odd/even nodes"
    ],
    whenToUse: [
      "Input is a singly or doubly linked list",
      "You need O(1) extra space re-linking of nodes",
      "Cycle detection or finding the middle or Nth from the end"
    ],
    importantConcepts: [
      "Dummy head node",
      "Pointer reversal",
      "Fast and slow pointers",
      "Merging two sorted lists"
    ],
    commonApproaches: [
      "Use a Sentinel / Dummy Node before the head to eliminate edge-case conditionals for head mutations",
      "Standard 3-pointer reversal: prev, curr, nextTemp",
      "Recursion for reversal and structural traversal"
    ],
    commonMistakes: [
      "Losing reference to the remaining chain before updating curr.next",
      "Creating accidental memory cycles by failing to terminate the final node with null",
      "Edge cases: empty list, single node list, two-node list"
    ],
    tags: ["Pointers", "In-Place", "Sentinel Node", "Reversal"]
  },
  {
    id: "pat-12",
    slug: "stacks",
    name: "Stacks",
    category: "Data Structure Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 12,
    description:
      "Last-in, first-out storage for matching nested structure, undoing work, and evaluating expressions in a single left-to-right pass.",
    recognitionHints: [
      "Matching or nesting: brackets, tags, or nested calls",
      "Most recent unresolved item must be handled first",
      "Expression evaluation or decoding with operators and operands",
      "Undo or backtrack to the previous state"
    ],
    whenToUse: [
      "Nested structure that must close in reverse order",
      "You need the most recent item that satisfies a condition",
      "Converting recursion to iteration"
    ],
    importantConcepts: [
      "LIFO order",
      "Push and pop in O(1)",
      "Auxiliary data kept per entry (min stack)",
      "Stack of indices versus stack of values"
    ],
    commonApproaches: [
      "Push on open, pop and compare on close",
      "Store extra data with each entry (value plus running min)",
      "Two stacks for operands and operators",
      "Replace recursion with an explicit stack"
    ],
    commonMistakes: [
      "Popping from an empty stack",
      "Forgetting to check the stack is empty at the end",
      "Mixing up operand order when evaluating subtraction or division"
    ],
    tags: ["Stack", "LIFO", "Parsing", "Matching"]
  },
  {
    id: "pat-13",
    slug: "queues",
    name: "Queues",
    category: "Data Structure Patterns",
    difficultyLevel: "Beginner",
    sortOrder: 13,
    description:
      "First-in, first-out processing for level-by-level traversal, shortest path on unweighted graphs, and sliding time windows.",
    recognitionHints: [
      "Process items in the order they arrived",
      "Level-order traversal or minimum number of steps in an unweighted structure",
      "Only the most recent time window of events matters",
      "Implement one structure using another (queue from stacks)"
    ],
    whenToUse: [
      "Shortest path in an unweighted graph or grid",
      "Level-order processing of a tree",
      "Streams where old events expire"
    ],
    importantConcepts: [
      "FIFO order",
      "Enqueue, dequeue, and peek in O(1)",
      "BFS level boundaries",
      "Deque for both-end access"
    ],
    commonApproaches: [
      "BFS with a queue and a visited set",
      "Process one level at a time using the queue size",
      "Deque that drops expired items from the front",
      "Circular buffer with head and tail indices"
    ],
    commonMistakes: [
      "Marking visited on dequeue instead of enqueue, which duplicates work",
      "Using an array shift in a hot loop that makes it O(N^2)",
      "Wrap-around bugs in circular queues"
    ],
    tags: ["Queue", "FIFO", "BFS", "Deque"]
  },
  {
    id: "pat-14",
    slug: "monotonic-stack",
    name: "Monotonic Stack",
    category: "Advanced Techniques",
    difficultyLevel: "Intermediate",
    sortOrder: 14,
    description:
      "A stack kept in increasing or decreasing order so each element finds its next greater or smaller neighbor, and every element is pushed and popped once.",
    recognitionHints: [
      "Find the next greater or next smaller element for each position",
      "How many days or steps until a larger or smaller value",
      "Largest rectangle, span, or area bounded by nearest smaller values",
      "Brute force scans forward from every index"
    ],
    whenToUse: [
      "Nearest greater or smaller neighbor queries",
      "Histogram and span style problems",
      "Brute force is O(N^2) due to forward scans"
    ],
    importantConcepts: [
      "Monotonic increasing versus decreasing stack",
      "Amortized O(N) because each item is popped once",
      "Indices on the stack for distance and width",
      "Circular array handling"
    ],
    commonApproaches: [
      "Keep indices on the stack and pop while the new value breaks the order",
      "Answer for the popped element is resolved by the incoming element",
      "Iterate twice (or a sentinel) for circular arrays",
      "Compute left and right boundaries with two passes"
    ],
    commonMistakes: [
      "Storing values when indices are needed to compute distances",
      "Wrong comparison (strict versus non-strict) that mishandles equal values",
      "Forgetting to flush the stack at the end of the pass"
    ],
    tags: ["Monotonic", "Stack", "Next Greater", "O(N)"]
  },
  {
    id: "pat-15",
    slug: "trees",
    name: "Trees",
    category: "Data Structure Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 15,
    description:
      "Binary trees: traverse with DFS or BFS, combine results from left and right subtrees, and track values passed down or returned up.",
    recognitionHints: [
      "Input is a binary tree root",
      "Answer depends on left and right subtree results (height, diameter, path sum)",
      "Level-by-level or view-from-a-side requirements",
      "Compare or mirror two trees"
    ],
    whenToUse: [
      "Any binary tree input",
      "The answer decomposes over subtrees",
      "You need level or side views"
    ],
    importantConcepts: [
      "Preorder, inorder, postorder",
      "Height and depth",
      "Return value versus global answer",
      "Level-order traversal with queue size"
    ],
    commonApproaches: [
      "Recursive DFS returning a value from each subtree",
      "Pass bounds or running state down as parameters",
      "BFS with a queue for level order",
      "Postorder to combine children before the parent"
    ],
    commonMistakes: [
      "Missing the null base case",
      "Confusing the value returned up with the answer tracked globally (diameter, max path)",
      "Recursing deeply on skewed trees without considering stack depth"
    ],
    tags: ["Binary Tree", "DFS", "BFS", "Recursion"]
  },
  {
    id: "pat-16",
    slug: "binary-search-trees",
    name: "Binary Search Trees",
    category: "Data Structure Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 16,
    description:
      "Trees where left values are smaller and right values are larger. The ordering allows search, insert, and delete in O(height) and sorted output from inorder traversal.",
    recognitionHints: [
      "Statement says binary search tree or sorted ordering by node value",
      "Find the kth smallest, search, insert, or delete a value",
      "Inorder traversal gives sorted order",
      "Build a balanced tree from sorted data"
    ],
    whenToUse: [
      "The BST ordering property is stated",
      "You need sorted order without sorting",
      "Building a balanced tree from sorted input"
    ],
    importantConcepts: [
      "BST invariant",
      "Inorder gives sorted order",
      "Successor and predecessor",
      "Balanced versus skewed height"
    ],
    commonApproaches: [
      "Walk left or right by comparing against the target",
      "Inorder traversal (iterative or recursive) to visit values in order",
      "Pick the middle element as root when building from a sorted array",
      "Delete by replacing with the inorder successor or predecessor"
    ],
    commonMistakes: [
      "Checking only the parent when validating, not the full allowed range",
      "Forgetting that an unbalanced BST degrades to O(N)",
      "Mishandling the node with two children on delete"
    ],
    tags: ["BST", "Inorder", "Ordered", "Search"]
  },
  {
    id: "pat-17",
    slug: "heaps-and-priority-queues",
    name: "Heaps and Priority Queues",
    category: "Data Structure Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 17,
    description:
      "Maintain partial orderings over streaming or static data to retrieve minimum or maximum elements in O(log K) insertion time.",
    recognitionHints: [
      "Finding the K-th largest or K-th smallest elements",
      "Top K frequent elements or streaming median calculation",
      "Merging K sorted lists or continuously scheduling tasks by priority"
    ],
    whenToUse: [
      "You repeatedly need the current smallest or largest item",
      "Top K or Kth element questions",
      "Merging several sorted streams or scheduling by priority"
    ],
    importantConcepts: [
      "Min heap versus max heap",
      "Push and pop in O(log N)",
      "Heap of size K for top K",
      "Two heaps for running median"
    ],
    commonApproaches: [
      "Min-heap of size K to find the K-th largest element (root holds answer)",
      "Max-heap of size K to find the K-th smallest element",
      "Two heaps (Max-heap for lower half, Min-heap for upper half) for running median"
    ],
    commonMistakes: [
      "Using full sort O(N log N) when Heap can do O(N log K)",
      "Inverting comparator logic in custom priority queues",
      "JavaScript lack of built-in PriorityQueue (requires implementing array-based binary heap)"
    ],
    tags: ["Top-K", "Min-Heap", "Max-Heap", "Streaming Data"]
  },
  {
    id: "pat-18",
    slug: "graphs",
    name: "Graphs",
    category: "Advanced Techniques",
    difficultyLevel: "Advanced",
    sortOrder: 18,
    description:
      "Explore interconnected networks of vertices and edges using Depth-First Search, Breadth-First Search, and shortest-path heuristics.",
    recognitionHints: [
      "Grid matrix representations (islands, mazes, coordinates)",
      "Finding connected components, reachability, or shortest distance in unweighted graph",
      "Cycle detection in directed and undirected networks"
    ],
    whenToUse: [
      "Entities with pairwise relationships (grid cells, courses, networks)",
      "Connected components, reachability, or shortest steps",
      "Dependency ordering that must be acyclic (topological sort)"
    ],
    importantConcepts: [
      "Adjacency list versus matrix",
      "DFS versus BFS and what each finds",
      "Visited set to prevent cycles",
      "Topological order with indegrees (Kahn's algorithm)"
    ],
    commonApproaches: [
      "Adjacency list representation using Map or array of arrays",
      "Visited set or in-place matrix mutation to prevent endless cycle re-visiting",
      "BFS with queue for finding the unweighted shortest path level by level",
      "DFS for exhaustive path finding and connected component identification"
    ],
    commonMistakes: [
      "Forgetting to mark nodes as visited before pushing them to the queue in BFS (leads to duplicate queue entries and exponential memory)",
      "Out-of-bounds index errors when scanning 4-directional matrix neighbors (up, down, left, right)",
      "Confusing directed graph cycle detection (3 colors/states) with undirected (parent pointer)"
    ],
    tags: ["Matrix", "BFS", "DFS", "Shortest Path", "Connected Components"]
  },
  {
    id: "pat-19",
    slug: "dynamic-programming",
    name: "Dynamic Programming",
    category: "Advanced Techniques",
    difficultyLevel: "Advanced",
    sortOrder: 19,
    description:
      "Break complex optimization problems into overlapping subproblems, memoizing or tabulating intermediate states to prevent redundant re-computation.",
    recognitionHints: [
      "Problem exhibits optimal substructure and overlapping subproblems",
      "Questions asking for count of ways, minimum cost, maximum value, or true/false feasibility",
      "Input is an array, matrix, or string where brute force recursion explodes exponentially"
    ],
    whenToUse: [
      "Optimal substructure with overlapping subproblems",
      "Count the ways or find a min or max over choices",
      "A brute force recursion repeats the same arguments"
    ],
    importantConcepts: [
      "State definition",
      "Transition (recurrence)",
      "Memoization versus tabulation",
      "Space optimization by keeping only needed rows"
    ],
    commonApproaches: [
      "Top-Down with Memoization: standard recursion enhanced with cache/memo object",
      "Bottom-Up Tabulation: 1D or 2D array iteratively built from base cases",
      "Space Optimization: compress DP array to variables when state only depends on previous row"
    ],
    commonMistakes: [
      "Incorrect base case definitions leading to corrupted DP state tables",
      "Allocating full 2D array when only the previous row is needed",
      "Off-by-one errors in state sizing (e.g., dp array size N vs N + 1)"
    ],
    tags: ["Memoization", "Tabulation", "State Machine", "Optimal Substructure"]
  },
  {
    id: "pat-20",
    slug: "greedy-algorithms",
    name: "Greedy Algorithms",
    category: "Core Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 20,
    description:
      "Make locally optimal choices at each decision step with the guarantee that the local optimum yields a globally optimal solution.",
    recognitionHints: [
      "Optimization problems where past decisions don't affect future choices (Optimal Substructure + Greedy Choice Property)",
      "Gas station circuit, jump game, task scheduler, fractional knapsack",
      "Maximizing profit or minimizing resources through sorting and linear scanning"
    ],
    whenToUse: [
      "A local best choice provably leads to a global best",
      "Scheduling or interval selection after sorting",
      "You can justify the choice with an exchange argument"
    ],
    importantConcepts: [
      "Greedy choice property",
      "Exchange argument",
      "Sorting as the first step",
      "Counter-example check against dynamic programming"
    ],
    commonApproaches: [
      "Sort elements by utility ratio or boundary criteria",
      "Keep track of running maximum reach or minimum required resources",
      "Prove greedy choice property by contradiction or induction"
    ],
    commonMistakes: [
      "Applying greedy approach to dynamic programming problems where local optimum misses global maximum",
      "Failing to sort items before applying the greedy heuristic",
      "Not handling edge cases where multiple identical choices exist"
    ],
    tags: ["Locally Optimal", "Sorting", "Optimization", "Jump Game"]
  },
  {
    id: "pat-21",
    slug: "tries",
    name: "Tries",
    category: "Data Structure Patterns",
    difficultyLevel: "Intermediate",
    sortOrder: 21,
    description:
      "Structure string characters into prefix trees for prefix lookups, autocomplete suggestions, and dictionary word searches.",
    recognitionHints: [
      "Dictionary lookups with common prefixes",
      "Autocomplete, spell checkers, or word search on grid with a lexicon",
      "Longest common prefix or bitwise Trie for maximum XOR calculations"
    ],
    whenToUse: [
      "Many prefix queries over a set of words",
      "Autocomplete or dictionary lookups",
      "Searching a grid for words from a dictionary"
    ],
    importantConcepts: [
      "Node with children map and end-of-word flag",
      "Insert, search, and prefix search in O(length)",
      "Trie plus DFS for word search",
      "Space cost versus a hash set"
    ],
    commonApproaches: [
      "TrieNode class containing a children map/array and an isEndOfWord boolean flag",
      "Insert: traverse characters creating new nodes as needed, mark end flag",
      "Search: follow character pointers; return true only if final node is marked isEndOfWord"
    ],
    commonMistakes: [
      "Allocating fixed 26-element arrays when characters include uppercase, numbers, or symbols",
      "Returning true for prefix search instead of checking isEndOfWord on exact searches",
      "High memory consumption without node pruning"
    ],
    tags: ["Prefix Tree", "Strings", "Autocomplete", "Dictionary"]
  },
  {
    id: "pat-22",
    slug: "disjoint-set-union",
    name: "Disjoint Set Union",
    category: "Advanced Techniques",
    difficultyLevel: "Advanced",
    sortOrder: 22,
    description:
      "Track partitioned disjoint sets with near constant-time Find and Union operations using path compression and union by rank.",
    recognitionHints: [
      "Determining dynamic connectivity between pairs of nodes",
      "Cycle detection in undirected graphs",
      "Counting total number of connected components or Kruskal's Minimum Spanning Tree"
    ],
    whenToUse: [
      "Dynamically merging groups and asking whether two items are connected",
      "Counting connected components as edges arrive",
      "Detecting the edge that creates a cycle in an undirected graph"
    ],
    importantConcepts: [
      "find with path compression",
      "union by rank or size",
      "Component count decreases on a successful union",
      "Equivalence relations"
    ],
    commonApproaches: [
      "DisjointSet class with parent[] and rank[] (or size[]) arrays",
      "Find with Path Compression: root = find(parent[x]); parent[x] = root; return root;",
      "Union by Rank: attach shallower tree under deeper tree root to maintain balanced depth"
    ],
    commonMistakes: [
      "Omitting path compression, causing find operations to degrade to O(N)",
      "Forgetting to check if parents are already equal before unioning (which increments component count incorrectly)",
      "Applying Union-Find directly to directed graphs (only suitable for undirected connectivity)"
    ],
    tags: ["Disjoint Set", "Path Compression", "Graph Connectivity", "Kruskal"]
  }
];

/**
 * Old slug -> new slug. Every slug used by the earlier 18-pattern layout must
 * stay resolvable (tests/unit/dsa-data.test.ts enforces this).
 */
export const LEGACY_PATTERN_SLUGS: Record<string, string> = {
  "arrays-and-hashing": "hashing",
  "stacks-and-queues": "stacks",
  "trees-and-bst": "trees",
  "graphs-and-traversal": "graphs",
  "union-find": "disjoint-set-union",
  "fast-and-slow-pointers": "two-pointers",
  intervals: "arrays-and-strings",
  "topological-sorting": "graphs"
};

/**
 * Returns the current slug for a pattern slug, following the legacy map.
 * Unknown slugs return undefined.
 */
export function resolvePatternSlug(slug: string): string | undefined {
  if (PATTERNS.some(p => p.slug === slug)) return slug;
  return Object.prototype.hasOwnProperty.call(LEGACY_PATTERN_SLUGS, slug)
    ? LEGACY_PATTERN_SLUGS[slug]
    : undefined;
}
