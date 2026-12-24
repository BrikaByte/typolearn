import type { Algorithm, CodeLang, LearningPath } from './types.ts'

// To add an algorithm: append an entry with code in any subset of CODE_LANGS.
// Go snippets use \t (real tabs, as gofmt does); everything else uses 4 spaces.
const wiki = (page: string) => ({ label: `Wikipedia: ${page.replace(/_/g, ' ')}`, url: `https://en.wikipedia.org/wiki/${page}` })

export const ALGORITHMS: Algorithm[] = [
  {
    id: 'gcd', title: 'Greatest common divisor (Euclid)', topic: 'Math', difficulty: 'beginner',
    explanation: 'Euclid’s algorithm relies on gcd(a, b) = gcd(b, a mod b). Each step replaces the pair with a smaller one, and when the remainder reaches 0 the other number is the answer. It is one of the oldest algorithms still in everyday use.',
    concepts: ['loops', 'modulo operator', 'invariants'], time: 'O(log min(a, b))', space: 'O(1)',
    refs: [wiki('Euclidean_algorithm')],
    code: {
      python: `def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a`,
      javascript: `function gcd(a, b) {
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
}`,
      java: `static int gcd(int a, int b) {
    while (b != 0) {
        int t = b;
        b = a % b;
        a = t;
    }
    return a;
}`,
      c: `int gcd(int a, int b) {
    while (b != 0) {
        int t = b;
        b = a % b;
        a = t;
    }
    return a;
}`,
      cpp: `int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}`,
      go: `func gcd(a, b int) int {
\tfor b != 0 {
\t\ta, b = b, a%b
\t}
\treturn a
}`,
      rust: `fn gcd(mut a: u64, mut b: u64) -> u64 {
    while b != 0 {
        let t = b;
        b = a % b;
        a = t;
    }
    a
}`,
    },
  },
  {
    id: 'linear-search', title: 'Linear search', topic: 'Searching', difficulty: 'beginner',
    explanation: 'Check every element in order until the target is found. It works on any list, sorted or not, and is the baseline every other search is measured against.',
    concepts: ['iteration', 'early return', 'sentinel value -1'], time: 'O(n)', space: 'O(1)',
    refs: [wiki('Linear_search')],
    code: {
      python: `def linear_search(items, target):
    for i, item in enumerate(items):
        if item == target:
            return i
    return -1`,
      javascript: `function linearSearch(items, target) {
    for (let i = 0; i < items.length; i++) {
        if (items[i] === target) return i;
    }
    return -1;
}`,
      java: `static int linearSearch(int[] items, int target) {
    for (int i = 0; i < items.length; i++) {
        if (items[i] == target) return i;
    }
    return -1;
}`,
      c: `int linear_search(const int *items, int n, int target) {
    for (int i = 0; i < n; i++) {
        if (items[i] == target) return i;
    }
    return -1;
}`,
      cpp: `int linearSearch(const std::vector<int>& items, int target) {
    for (size_t i = 0; i < items.size(); i++) {
        if (items[i] == target) return static_cast<int>(i);
    }
    return -1;
}`,
    },
  },
  {
    id: 'binary-search', title: 'Binary search', topic: 'Searching', difficulty: 'intermediate',
    explanation: 'On a sorted array, compare the target with the middle element and discard the half that cannot contain it. Each comparison halves the search space. Computing mid as lo + (hi - lo) / 2 avoids integer overflow in fixed-width languages.',
    concepts: ['divide and conquer', 'loop invariants', 'off-by-one boundaries', 'integer overflow'], time: 'O(log n)', space: 'O(1)',
    refs: [wiki('Binary_search')],
    code: {
      python: `def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      javascript: `function binarySearch(items, target) {
    let lo = 0, hi = items.length - 1;
    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (items[mid] === target) return mid;
        if (items[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      java: `static int binarySearch(int[] items, int target) {
    int lo = 0, hi = items.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (items[mid] == target) return mid;
        if (items[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      c: `int binary_search(const int *items, int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (items[mid] == target) return mid;
        if (items[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      cpp: `int binarySearch(const std::vector<int>& items, int target) {
    int lo = 0, hi = static_cast<int>(items.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (items[mid] == target) return mid;
        if (items[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      go: `func binarySearch(items []int, target int) int {
\tlo, hi := 0, len(items)-1
\tfor lo <= hi {
\t\tmid := lo + (hi-lo)/2
\t\tif items[mid] == target {
\t\t\treturn mid
\t\t} else if items[mid] < target {
\t\t\tlo = mid + 1
\t\t} else {
\t\t\thi = mid - 1
\t\t}
\t}
\treturn -1
}`,
      rust: `fn binary_search(items: &[i32], target: i32) -> Option<usize> {
    let (mut lo, mut hi) = (0, items.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if items[mid] == target {
            return Some(mid);
        } else if items[mid] < target {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    None
}`,
    },
  },
  {
    id: 'factorial', title: 'Factorial (recursion)', topic: 'Recursion', difficulty: 'beginner',
    explanation: 'n! = n × (n − 1)!, with 1! = 0! = 1 as the base case. Every recursive function needs a base case that stops the recursion and a step that moves toward it. Each call waits on the call stack until the one below it returns.',
    concepts: ['base case', 'recursive step', 'call stack', 'integer overflow'], time: 'O(n)', space: 'O(n) call stack',
    refs: [wiki('Factorial'), wiki('Recursion_(computer_science)')],
    code: {
      python: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
      javascript: `function factorial(n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
      java: `static long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
      c: `unsigned long long factorial(unsigned n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
      cpp: `long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
    },
  },
  {
    id: 'bubble-sort', title: 'Bubble sort', topic: 'Sorting', difficulty: 'beginner',
    explanation: 'Repeatedly swap adjacent elements that are out of order; after pass i the i largest elements are in their final place. The swapped flag stops early on already-sorted input. It is too slow for real data, but it is a clear first lesson in nested loops.',
    concepts: ['nested loops', 'swapping', 'early exit', 'stable sorting'], time: 'O(n²) worst, O(n) best', space: 'O(1)',
    refs: [wiki('Bubble_sort')],
    code: {
      python: `def bubble_sort(items):
    n = len(items)
    for i in range(n):
        swapped = False
        for j in range(n - 1 - i):
            if items[j] > items[j + 1]:
                items[j], items[j + 1] = items[j + 1], items[j]
                swapped = True
        if not swapped:
            break
    return items`,
      javascript: `function bubbleSort(items) {
    for (let i = 0; i < items.length; i++) {
        let swapped = false;
        for (let j = 0; j < items.length - 1 - i; j++) {
            if (items[j] > items[j + 1]) {
                [items[j], items[j + 1]] = [items[j + 1], items[j]];
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    return items;
}`,
      java: `static void bubbleSort(int[] items) {
    for (int i = 0; i < items.length; i++) {
        boolean swapped = false;
        for (int j = 0; j < items.length - 1 - i; j++) {
            if (items[j] > items[j + 1]) {
                int tmp = items[j];
                items[j] = items[j + 1];
                items[j + 1] = tmp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      c: `void bubble_sort(int *items, int n) {
    for (int i = 0; i < n; i++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - i; j++) {
            if (items[j] > items[j + 1]) {
                int tmp = items[j];
                items[j] = items[j + 1];
                items[j + 1] = tmp;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}`,
      cpp: `void bubbleSort(std::vector<int>& items) {
    for (size_t i = 0; i < items.size(); i++) {
        bool swapped = false;
        for (size_t j = 0; j + 1 < items.size() - i; j++) {
            if (items[j] > items[j + 1]) {
                std::swap(items[j], items[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      go: `func bubbleSort(items []int) {
\tfor i := range items {
\t\tswapped := false
\t\tfor j := 0; j < len(items)-1-i; j++ {
\t\t\tif items[j] > items[j+1] {
\t\t\t\titems[j], items[j+1] = items[j+1], items[j]
\t\t\t\tswapped = true
\t\t\t}
\t\t}
\t\tif !swapped {
\t\t\treturn
\t\t}
\t}
}`,
    },
  },
  {
    id: 'insertion-sort', title: 'Insertion sort', topic: 'Sorting', difficulty: 'intermediate',
    explanation: 'Grow a sorted prefix one element at a time: take the next element and shift larger elements right until its slot is found. It is fast on small or nearly sorted arrays, which is why real sorting libraries use it for short runs.',
    concepts: ['sorted prefix invariant', 'shifting vs swapping', 'adaptive algorithms'], time: 'O(n²) worst, O(n) best', space: 'O(1)',
    refs: [wiki('Insertion_sort')],
    code: {
      python: `def insertion_sort(items):
    for i in range(1, len(items)):
        key = items[i]
        j = i - 1
        while j >= 0 and items[j] > key:
            items[j + 1] = items[j]
            j -= 1
        items[j + 1] = key
    return items`,
      javascript: `function insertionSort(items) {
    for (let i = 1; i < items.length; i++) {
        const key = items[i];
        let j = i - 1;
        while (j >= 0 && items[j] > key) {
            items[j + 1] = items[j];
            j--;
        }
        items[j + 1] = key;
    }
    return items;
}`,
      java: `static void insertionSort(int[] items) {
    for (int i = 1; i < items.length; i++) {
        int key = items[i];
        int j = i - 1;
        while (j >= 0 && items[j] > key) {
            items[j + 1] = items[j];
            j--;
        }
        items[j + 1] = key;
    }
}`,
      c: `void insertion_sort(int *items, int n) {
    for (int i = 1; i < n; i++) {
        int key = items[i];
        int j = i - 1;
        while (j >= 0 && items[j] > key) {
            items[j + 1] = items[j];
            j--;
        }
        items[j + 1] = key;
    }
}`,
      cpp: `void insertionSort(std::vector<int>& items) {
    for (size_t i = 1; i < items.size(); i++) {
        int key = items[i];
        int j = static_cast<int>(i) - 1;
        while (j >= 0 && items[j] > key) {
            items[j + 1] = items[j];
            j--;
        }
        items[j + 1] = key;
    }
}`,
    },
  },
  {
    id: 'merge-sort', title: 'Merge sort', topic: 'Sorting', difficulty: 'advanced',
    explanation: 'Split the array in half, sort each half recursively, then merge the two sorted halves by repeatedly taking the smaller head. There are log n levels of splitting and each level does O(n) merging work. It is stable and its running time is guaranteed.',
    concepts: ['divide and conquer', 'recursion', 'merging sorted sequences', 'stability'], time: 'O(n log n)', space: 'O(n)',
    refs: [wiki('Merge_sort')],
    code: {
      python: `def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged`,
      javascript: `function mergeSort(items) {
    if (items.length <= 1) return items;
    const mid = Math.floor(items.length / 2);
    const left = mergeSort(items.slice(0, mid));
    const right = mergeSort(items.slice(mid));
    const merged = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
        merged.push(left[i] <= right[j] ? left[i++] : right[j++]);
    }
    return merged.concat(left.slice(i), right.slice(j));
}`,
      java: `static int[] mergeSort(int[] items) {
    if (items.length <= 1) return items;
    int mid = items.length / 2;
    int[] left = mergeSort(Arrays.copyOfRange(items, 0, mid));
    int[] right = mergeSort(Arrays.copyOfRange(items, mid, items.length));
    int[] merged = new int[items.length];
    int i = 0, j = 0, k = 0;
    while (i < left.length && j < right.length) {
        merged[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    }
    while (i < left.length) merged[k++] = left[i++];
    while (j < right.length) merged[k++] = right[j++];
    return merged;
}`,
      c: `void merge_sort(int *a, int *tmp, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    merge_sort(a, tmp, lo, mid);
    merge_sort(a, tmp, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    for (k = lo; k < hi; k++) a[k] = tmp[k];
}`,
      cpp: `void mergeSort(std::vector<int>& a, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid, hi);
    std::inplace_merge(a.begin() + lo, a.begin() + mid, a.begin() + hi);
}`,
    },
  },
  {
    id: 'quick-sort', title: 'Quicksort (Lomuto)', topic: 'Sorting', difficulty: 'advanced',
    explanation: 'Pick a pivot and partition the array so smaller elements come before it and larger ones after it; the pivot is then in its final position. Recurse on both sides. It is very fast in practice but degrades to O(n²) on bad pivots, so real implementations pick pivots randomly or by median-of-three.',
    concepts: ['partitioning', 'in-place algorithms', 'pivot choice', 'average vs worst case'], time: 'O(n log n) average, O(n²) worst', space: 'O(log n) stack',
    refs: [wiki('Quicksort')],
    code: {
      python: `def quick_sort(items, lo=0, hi=None):
    if hi is None:
        hi = len(items) - 1
    if lo < hi:
        p = partition(items, lo, hi)
        quick_sort(items, lo, p - 1)
        quick_sort(items, p + 1, hi)
    return items


def partition(items, lo, hi):
    pivot = items[hi]
    i = lo
    for j in range(lo, hi):
        if items[j] < pivot:
            items[i], items[j] = items[j], items[i]
            i += 1
    items[i], items[hi] = items[hi], items[i]
    return i`,
      javascript: `function quickSort(items, lo = 0, hi = items.length - 1) {
    if (lo < hi) {
        const p = partition(items, lo, hi);
        quickSort(items, lo, p - 1);
        quickSort(items, p + 1, hi);
    }
    return items;
}

function partition(items, lo, hi) {
    const pivot = items[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
        if (items[j] < pivot) {
            [items[i], items[j]] = [items[j], items[i]];
            i++;
        }
    }
    [items[i], items[hi]] = [items[hi], items[i]];
    return i;
}`,
      java: `static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) swap(a, i++, j);
    }
    swap(a, i, hi);
    quickSort(a, lo, i - 1);
    quickSort(a, i + 1, hi);
}

static void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}`,
      c: `void swap(int *a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}

void quick_sort(int *a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) swap(a, i++, j);
    }
    swap(a, i, hi);
    quick_sort(a, lo, i - 1);
    quick_sort(a, i + 1, hi);
}`,
      cpp: `void quickSort(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) std::swap(a[i++], a[j]);
    }
    std::swap(a[i], a[hi]);
    quickSort(a, lo, i - 1);
    quickSort(a, i + 1, hi);
}`,
    },
  },
  {
    id: 'fibonacci-memo', title: 'Fibonacci with memoization', topic: 'Dynamic programming', difficulty: 'intermediate',
    explanation: 'Plain recursive Fibonacci recomputes the same subproblems exponentially many times. Caching each result the first time it is computed (memoization) means every n is solved once. This is the core idea of top-down dynamic programming.',
    concepts: ['overlapping subproblems', 'memoization', 'hash maps', 'top-down DP'], time: 'O(n)', space: 'O(n)',
    refs: [wiki('Memoization'), wiki('Fibonacci_sequence')],
    code: {
      python: `from functools import lru_cache


@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
      javascript: `function fib(n, memo = new Map()) {
    if (n < 2) return n;
    if (memo.has(n)) return memo.get(n);
    const value = fib(n - 1, memo) + fib(n - 2, memo);
    memo.set(n, value);
    return value;
}`,
      java: `static long fib(int n, Map<Integer, Long> memo) {
    if (n < 2) return n;
    if (memo.containsKey(n)) return memo.get(n);
    long value = fib(n - 1, memo) + fib(n - 2, memo);
    memo.put(n, value);
    return value;
}`,
      c: `long long memo[92];

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = fib(n - 1) + fib(n - 2);
}`,
      cpp: `long long fib(int n, std::unordered_map<int, long long>& memo) {
    if (n < 2) return n;
    auto it = memo.find(n);
    if (it != memo.end()) return it->second;
    return memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
}`,
      go: `func fib(n int, memo map[int]int) int {
\tif n < 2 {
\t\treturn n
\t}
\tif v, ok := memo[n]; ok {
\t\treturn v
\t}
\tmemo[n] = fib(n-1, memo) + fib(n-2, memo)
\treturn memo[n]
}`,
      rust: `use std::collections::HashMap;

fn fib(n: u64, memo: &mut HashMap<u64, u64>) -> u64 {
    if n < 2 {
        return n;
    }
    if let Some(&v) = memo.get(&n) {
        return v;
    }
    let value = fib(n - 1, memo) + fib(n - 2, memo);
    memo.insert(n, value);
    value
}`,
    },
  },
  {
    id: 'balanced-brackets', title: 'Balanced brackets (stack)', topic: 'Data structures', difficulty: 'intermediate',
    explanation: 'Push every opening bracket onto a stack. On a closing bracket, the top of the stack must be its matching opener. The string is balanced if the stack ends up empty. Compilers and editors use the same last-in, first-out idea to match nested structures.',
    concepts: ['stack (LIFO)', 'matching pairs', 'early rejection'], time: 'O(n)', space: 'O(n)',
    refs: [wiki('Stack_(abstract_data_type)')],
    code: {
      python: `def is_balanced(text):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in text:
        if ch in '([{':
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack`,
      javascript: `function isBalanced(text) {
    const pairs = { ')': '(', ']': '[', '}': '{' };
    const stack = [];
    for (const ch of text) {
        if ('([{'.includes(ch)) stack.push(ch);
        else if (ch in pairs && stack.pop() !== pairs[ch]) return false;
    }
    return stack.length === 0;
}`,
      java: `static boolean isBalanced(String text) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char ch : text.toCharArray()) {
        if (ch == '(' || ch == '[' || ch == '{') {
            stack.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            char open = ch == ')' ? '(' : ch == ']' ? '[' : '{';
            if (stack.isEmpty() || stack.pop() != open) return false;
        }
    }
    return stack.isEmpty();
}`,
      c: `int is_balanced(const char *s) {
    char stack[256];
    int top = 0;
    for (; *s; s++) {
        if (*s == '(' || *s == '[' || *s == '{') {
            if (top == 256) return 0;
            stack[top++] = *s;
        } else if (*s == ')' || *s == ']' || *s == '}') {
            char open = *s == ')' ? '(' : *s == ']' ? '[' : '{';
            if (top == 0 || stack[--top] != open) return 0;
        }
    }
    return top == 0;
}`,
      cpp: `bool isBalanced(const std::string& text) {
    std::stack<char> stack;
    for (char ch : text) {
        if (ch == '(' || ch == '[' || ch == '{') {
            stack.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            char open = ch == ')' ? '(' : ch == ']' ? '[' : '{';
            if (stack.empty() || stack.top() != open) return false;
            stack.pop();
        }
    }
    return stack.empty();
}`,
    },
  },
  {
    id: 'reverse-linked-list', title: 'Reverse a linked list', topic: 'Data structures', difficulty: 'intermediate',
    explanation: 'Walk the list once and point each node back at the previous one. Three pointers (prev, current, next) are enough, because next must be saved before the link is overwritten. This is a classic exercise in pointer manipulation.',
    concepts: ['linked lists', 'pointers / references', 'in-place mutation'], time: 'O(n)', space: 'O(1)',
    refs: [wiki('Linked_list')],
    code: {
      python: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next


def reverse(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev`,
      javascript: `class Node {
    constructor(value, next = null) {
        this.value = value;
        this.next = next;
    }
}

function reverse(head) {
    let prev = null;
    while (head) {
        const next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
      java: `static class Node {
    int value;
    Node next;
    Node(int value) { this.value = value; }
}

static Node reverse(Node head) {
    Node prev = null;
    while (head != null) {
        Node next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
      c: `struct node {
    int value;
    struct node *next;
};

struct node *reverse(struct node *head) {
    struct node *prev = NULL;
    while (head) {
        struct node *next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
      cpp: `struct Node {
    int value;
    Node* next = nullptr;
};

Node* reverse(Node* head) {
    Node* prev = nullptr;
    while (head) {
        Node* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
    },
  },
  {
    id: 'bfs', title: 'Breadth-first search', topic: 'Graphs', difficulty: 'advanced',
    explanation: 'Explore a graph level by level with a FIFO queue. The first time a node is reached is along a shortest path (by number of edges), so BFS computes unweighted shortest distances from the start node.',
    concepts: ['queue (FIFO)', 'visited set', 'adjacency lists', 'shortest paths in unweighted graphs'], time: 'O(V + E)', space: 'O(V)',
    refs: [wiki('Breadth-first_search')],
    code: {
      python: `from collections import deque


def bfs(graph, start):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return dist`,
      javascript: `function bfs(graph, start) {
    const dist = new Map([[start, 0]]);
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
        const node = queue[head];
        for (const next of graph[node] ?? []) {
            if (!dist.has(next)) {
                dist.set(next, dist.get(node) + 1);
                queue.push(next);
            }
        }
    }
    return dist;
}`,
      java: `static int[] bfs(List<List<Integer>> graph, int start) {
    int[] dist = new int[graph.size()];
    Arrays.fill(dist, -1);
    dist[start] = 0;
    Deque<Integer> queue = new ArrayDeque<>();
    queue.add(start);
    while (!queue.isEmpty()) {
        int node = queue.poll();
        for (int next : graph.get(node)) {
            if (dist[next] == -1) {
                dist[next] = dist[node] + 1;
                queue.add(next);
            }
        }
    }
    return dist;
}`,
      c: `void bfs(int n, int adj[n][n], int start, int dist[n]) {
    int queue[n], head = 0, tail = 0;
    for (int i = 0; i < n; i++) dist[i] = -1;
    dist[start] = 0;
    queue[tail++] = start;
    while (head < tail) {
        int node = queue[head++];
        for (int next = 0; next < n; next++) {
            if (adj[node][next] && dist[next] == -1) {
                dist[next] = dist[node] + 1;
                queue[tail++] = next;
            }
        }
    }
}`,
      cpp: `std::vector<int> bfs(const std::vector<std::vector<int>>& graph, int start) {
    std::vector<int> dist(graph.size(), -1);
    std::queue<int> queue;
    dist[start] = 0;
    queue.push(start);
    while (!queue.empty()) {
        int node = queue.front();
        queue.pop();
        for (int next : graph[node]) {
            if (dist[next] == -1) {
                dist[next] = dist[node] + 1;
                queue.push(next);
            }
        }
    }
    return dist;
}`,
    },
  },
  {
    id: 'dijkstra', title: "Dijkstra's shortest paths", topic: 'Graphs', difficulty: 'expert',
    explanation: 'Repeatedly settle the unvisited node with the smallest known distance and relax its outgoing edges. With non-negative weights, a settled distance can never improve later. A binary heap makes picking the minimum fast; the array version is simpler and fine for dense graphs.',
    concepts: ['greedy algorithms', 'priority queues', 'edge relaxation', 'non-negative weights'], time: 'O((V + E) log V) with a heap, O(V²) with an array', space: 'O(V)',
    refs: [wiki('Dijkstra%27s_algorithm')],
    code: {
      python: `import heapq


def dijkstra(graph, source):
    dist = {source: 0}
    heap = [(0, source)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist.get(node, float('inf')):
            continue
        for nxt, weight in graph[node]:
            nd = d + weight
            if nd < dist.get(nxt, float('inf')):
                dist[nxt] = nd
                heapq.heappush(heap, (nd, nxt))
    return dist`,
      javascript: `function dijkstra(graph, source) {
    const n = graph.length;
    const dist = new Array(n).fill(Infinity);
    const done = new Array(n).fill(false);
    dist[source] = 0;
    for (let round = 0; round < n; round++) {
        let u = -1;
        for (let v = 0; v < n; v++) {
            if (!done[v] && (u === -1 || dist[v] < dist[u])) u = v;
        }
        if (dist[u] === Infinity) break;
        done[u] = true;
        for (const [v, w] of graph[u]) {
            if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
    }
    return dist;
}`,
      java: `static long[] dijkstra(List<List<int[]>> graph, int source) {
    long[] dist = new long[graph.size()];
    Arrays.fill(dist, Long.MAX_VALUE);
    dist[source] = 0;
    PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(e -> e[0]));
    pq.add(new long[] {0, source});
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        int u = (int) top[1];
        if (top[0] > dist[u]) continue;
        for (int[] edge : graph.get(u)) {
            long nd = dist[u] + edge[1];
            if (nd < dist[edge[0]]) {
                dist[edge[0]] = nd;
                pq.add(new long[] {nd, edge[0]});
            }
        }
    }
    return dist;
}`,
      c: `void dijkstra(int n, int w[n][n], int source, int dist[n]) {
    int done[n];
    for (int i = 0; i < n; i++) {
        dist[i] = INT_MAX;
        done[i] = 0;
    }
    dist[source] = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int v = 0; v < n; v++) {
            if (!done[v] && (u == -1 || dist[v] < dist[u])) u = v;
        }
        if (dist[u] == INT_MAX) break;
        done[u] = 1;
        for (int v = 0; v < n; v++) {
            if (w[u][v] > 0 && dist[u] + w[u][v] < dist[v]) {
                dist[v] = dist[u] + w[u][v];
            }
        }
    }
}`,
      cpp: `std::vector<long long> dijkstra(const std::vector<std::vector<std::pair<int, int>>>& graph, int source) {
    std::vector<long long> dist(graph.size(), LLONG_MAX);
    using Item = std::pair<long long, int>;
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> pq;
    dist[source] = 0;
    pq.push({0, source});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : graph[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
    },
  },
  {
    id: 'knapsack', title: '0/1 knapsack', topic: 'Dynamic programming', difficulty: 'expert',
    explanation: 'best[c] holds the highest value that fits in capacity c using the items seen so far. For each item, loop the capacity downward so the item is used at most once: best[c] = max(best[c], best[c − w] + v). Bottom-up DP replaces exponential search with a table.',
    concepts: ['bottom-up DP', 'state definition', 'iteration order', 'space optimisation'], time: 'O(n · W)', space: 'O(W)',
    refs: [wiki('Knapsack_problem')],
    code: {
      python: `def knapsack(weights, values, capacity):
    best = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            best[c] = max(best[c], best[c - w] + v)
    return best[capacity]`,
      javascript: `function knapsack(weights, values, capacity) {
    const best = new Array(capacity + 1).fill(0);
    for (let i = 0; i < weights.length; i++) {
        for (let c = capacity; c >= weights[i]; c--) {
            best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);
        }
    }
    return best[capacity];
}`,
      java: `static int knapsack(int[] weights, int[] values, int capacity) {
    int[] best = new int[capacity + 1];
    for (int i = 0; i < weights.length; i++) {
        for (int c = capacity; c >= weights[i]; c--) {
            best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);
        }
    }
    return best[capacity];
}`,
      c: `int knapsack(const int *weights, const int *values, int n, int capacity) {
    int best[capacity + 1];
    memset(best, 0, sizeof best);
    for (int i = 0; i < n; i++) {
        for (int c = capacity; c >= weights[i]; c--) {
            int take = best[c - weights[i]] + values[i];
            if (take > best[c]) best[c] = take;
        }
    }
    return best[capacity];
}`,
      cpp: `int knapsack(const std::vector<int>& weights, const std::vector<int>& values, int capacity) {
    std::vector<int> best(capacity + 1, 0);
    for (size_t i = 0; i < weights.size(); i++) {
        for (int c = capacity; c >= weights[i]; c--) {
            best[c] = std::max(best[c], best[c - weights[i]] + values[i]);
        }
    }
    return best[capacity];
}`,
    },
  },
  {
    id: 'fizzbuzz', title: 'FizzBuzz', topic: 'Math', difficulty: 'beginner',
    explanation: 'Print the numbers from 1 to n, but “Fizz” for multiples of 3, “Buzz” for multiples of 5 and “FizzBuzz” for multiples of both. The order of the tests matters: 15 has to be checked first, or it would stop at “Fizz”.',
    concepts: ['loops', 'modulo operator', 'order of conditions'], time: 'O(n)', space: 'O(1)',
    refs: [wiki('Fizz_buzz')],
    code: {
      python: `def fizzbuzz(n):
    for i in range(1, n + 1):
        if i % 15 == 0:
            print("FizzBuzz")
        elif i % 3 == 0:
            print("Fizz")
        elif i % 5 == 0:
            print("Buzz")
        else:
            print(i)`,
      javascript: `function fizzBuzz(n) {
    for (let i = 1; i <= n; i++) {
        let word = "";
        if (i % 3 === 0) word += "Fizz";
        if (i % 5 === 0) word += "Buzz";
        console.log(word || i);
    }
}`,
      java: `static void fizzBuzz(int n) {
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) System.out.println("FizzBuzz");
        else if (i % 3 == 0) System.out.println("Fizz");
        else if (i % 5 == 0) System.out.println("Buzz");
        else System.out.println(i);
    }
}`,
      c: `void fizzbuzz(int n) {
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) puts("FizzBuzz");
        else if (i % 3 == 0) puts("Fizz");
        else if (i % 5 == 0) puts("Buzz");
        else printf("%d\\n", i);
    }
}`,
      go: `func fizzBuzz(n int) {
\tfor i := 1; i <= n; i++ {
\t\tswitch {
\t\tcase i%15 == 0:
\t\t\tfmt.Println("FizzBuzz")
\t\tcase i%3 == 0:
\t\t\tfmt.Println("Fizz")
\t\tcase i%5 == 0:
\t\t\tfmt.Println("Buzz")
\t\tdefault:
\t\t\tfmt.Println(i)
\t\t}
\t}
}`,
      rust: `fn fizzbuzz(n: u32) {
    for i in 1..=n {
        match (i % 3, i % 5) {
            (0, 0) => println!("FizzBuzz"),
            (0, _) => println!("Fizz"),
            (_, 0) => println!("Buzz"),
            _ => println!("{}", i),
        }
    }
}`,
    },
  },
  {
    id: 'sieve', title: 'Sieve of Eratosthenes', topic: 'Math', difficulty: 'intermediate',
    explanation: 'To find every prime up to n, start with all numbers marked prime and cross out the multiples of each prime you meet. Crossing out can start at p × p, because smaller multiples were already removed by smaller primes.',
    concepts: ['boolean arrays', 'nested loops', 'primes'], time: 'O(n log log n)', space: 'O(n)',
    refs: [wiki('Sieve_of_Eratosthenes')],
    code: {
      python: `def primes_up_to(n):
    is_prime = [True] * (n + 1)
    primes = []
    for p in range(2, n + 1):
        if is_prime[p]:
            primes.append(p)
            for multiple in range(p * p, n + 1, p):
                is_prime[multiple] = False
    return primes`,
      javascript: `function primesUpTo(n) {
    const isPrime = new Array(n + 1).fill(true);
    const primes = [];
    for (let p = 2; p <= n; p++) {
        if (!isPrime[p]) continue;
        primes.push(p);
        for (let m = p * p; m <= n; m += p) isPrime[m] = false;
    }
    return primes;
}`,
      java: `static List<Integer> primesUpTo(int n) {
    boolean[] composite = new boolean[n + 1];
    List<Integer> primes = new ArrayList<>();
    for (int p = 2; p <= n; p++) {
        if (composite[p]) continue;
        primes.add(p);
        for (long m = (long) p * p; m <= n; m += p) composite[(int) m] = true;
    }
    return primes;
}`,
      cpp: `std::vector<int> primesUpTo(int n) {
    std::vector<bool> composite(n + 1, false);
    std::vector<int> primes;
    for (int p = 2; p <= n; p++) {
        if (composite[p]) continue;
        primes.push_back(p);
        for (long long m = 1LL * p * p; m <= n; m += p) composite[m] = true;
    }
    return primes;
}`,
      rust: `fn primes_up_to(n: usize) -> Vec<usize> {
    let mut is_prime = vec![true; n + 1];
    let mut primes = Vec::new();
    for p in 2..=n {
        if !is_prime[p] {
            continue;
        }
        primes.push(p);
        for m in (p * p..=n).step_by(p) {
            is_prime[m] = false;
        }
    }
    primes
}`,
    },
  },
  {
    id: 'two-sum', title: 'Two sum with a hash map', topic: 'Data structures', difficulty: 'beginner',
    explanation: 'Find two numbers that add up to a target. Instead of testing every pair, remember each value already seen with its position, and ask whether the missing part, target − value, is among them. One pass is enough.',
    concepts: ['hash maps', 'trading space for time', 'complements'], time: 'O(n) on average', space: 'O(n)',
    refs: [wiki('Hash_table')],
    code: {
      python: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return None`,
      javascript: `function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need), i];
        seen.set(nums[i], i);
    }
    return null;
}`,
      java: `static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        Integer j = seen.get(target - nums[i]);
        if (j != null) return new int[] {j, i};
        seen.put(nums[i], i);
    }
    return null;
}`,
      cpp: `std::pair<int, int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) return {it->second, i};
        seen[nums[i]] = i;
    }
    return {-1, -1};
}`,
      go: `func twoSum(nums []int, target int) (int, int) {
\tseen := map[int]int{}
\tfor i, x := range nums {
\t\tif j, ok := seen[target-x]; ok {
\t\t\treturn j, i
\t\t}
\t\tseen[x] = i
\t}
\treturn -1, -1
}`,
      rust: `fn two_sum(nums: &[i32], target: i32) -> Option<(usize, usize)> {
    let mut seen = HashMap::new();
    for (i, &x) in nums.iter().enumerate() {
        if let Some(&j) = seen.get(&(target - x)) {
            return Some((j, i));
        }
        seen.insert(x, i);
    }
    None
}`,
    },
  },
  {
    id: 'hanoi', title: 'Tower of Hanoi', topic: 'Recursion', difficulty: 'intermediate',
    explanation: 'To move n disks, move the n − 1 smaller ones out of the way, move the largest, then move the smaller ones back on top. The recursion writes itself once you trust it with the smaller problem. It takes 2^n − 1 moves, and no solution is shorter.',
    concepts: ['recursion', 'base case', 'exponential growth'], time: 'O(2^n)', space: 'O(n)',
    refs: [wiki('Tower_of_Hanoi')],
    code: {
      python: `def hanoi(n, source, target, spare):
    if n == 0:
        return 0
    moves = hanoi(n - 1, source, spare, target)
    print(f"disk {n}: {source} -> {target}")
    return moves + 1 + hanoi(n - 1, spare, target, source)`,
      javascript: `function hanoi(n, source, target, spare) {
    if (n === 0) return 0;
    const before = hanoi(n - 1, source, spare, target);
    console.log(\`disk \${n}: \${source} -> \${target}\`);
    return before + 1 + hanoi(n - 1, spare, target, source);
}`,
      java: `static int hanoi(int n, char source, char target, char spare) {
    if (n == 0) return 0;
    int before = hanoi(n - 1, source, spare, target);
    System.out.println("disk " + n + ": " + source + " -> " + target);
    return before + 1 + hanoi(n - 1, spare, target, source);
}`,
      c: `int hanoi(int n, char source, char target, char spare) {
    if (n == 0) return 0;
    int before = hanoi(n - 1, source, spare, target);
    printf("disk %d: %c -> %c\\n", n, source, target);
    return before + 1 + hanoi(n - 1, spare, target, source);
}`,
    },
  },
  {
    id: 'kadane', title: 'Maximum subarray (Kadane)', topic: 'Dynamic programming', difficulty: 'intermediate',
    explanation: 'Find the largest sum of a run of neighbouring elements. At each element there is one decision: extend the current run, or start again here because the run so far only makes things worse. Starting from the first element, not 0, keeps it right when every number is negative.',
    concepts: ['running best', 'local vs global optimum'], time: 'O(n)', space: 'O(1)',
    refs: [wiki('Maximum_subarray_problem')],
    code: {
      python: `def max_subarray(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best`,
      javascript: `function maxSubarray(nums) {
    let best = nums[0];
    let current = nums[0];
    for (const x of nums.slice(1)) {
        current = Math.max(x, current + x);
        best = Math.max(best, current);
    }
    return best;
}`,
      java: `static int maxSubarray(int[] nums) {
    int best = nums[0], current = nums[0];
    for (int i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
    }
    return best;
}`,
      c: `int max_subarray(const int *nums, int n) {
    int best = nums[0], current = nums[0];
    for (int i = 1; i < n; i++) {
        current = current > 0 ? current + nums[i] : nums[i];
        if (current > best) best = current;
    }
    return best;
}`,
      go: `func maxSubarray(nums []int) int {
\tbest, current := nums[0], nums[0]
\tfor _, x := range nums[1:] {
\t\tif current < 0 {
\t\t\tcurrent = 0
\t\t}
\t\tcurrent += x
\t\tif current > best {
\t\t\tbest = current
\t\t}
\t}
\treturn best
}`,
      rust: `fn max_subarray(nums: &[i32]) -> i32 {
    let mut best = nums[0];
    let mut current = nums[0];
    for &x in &nums[1..] {
        current = x.max(current + x);
        best = best.max(current);
    }
    best
}`,
    },
  },
  {
    id: 'bst', title: 'Binary search tree', topic: 'Data structures', difficulty: 'intermediate',
    explanation: 'Every node keeps smaller values on its left and larger ones on its right, so each comparison discards one whole side. That is fast while the tree is balanced, but inserting sorted data builds a plain list, which is why balanced trees exist.',
    concepts: ['trees', 'recursion', 'ordering invariant'], time: 'O(log n) balanced, O(n) worst', space: 'O(n)',
    refs: [wiki('Binary_search_tree')],
    code: {
      python: `class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert(node, value):
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = insert(node.left, value)
    elif value > node.value:
        node.right = insert(node.right, value)
    return node

def contains(node, value):
    while node is not None and node.value != value:
        node = node.left if value < node.value else node.right
    return node is not None`,
      javascript: `function insert(node, value) {
    if (!node) return { value, left: null, right: null };
    if (value < node.value) node.left = insert(node.left, value);
    else if (value > node.value) node.right = insert(node.right, value);
    return node;
}

function contains(node, value) {
    while (node && node.value !== value) {
        node = value < node.value ? node.left : node.right;
    }
    return node !== null;
}`,
      java: `static class Node {
    int value;
    Node left, right;
    Node(int value) { this.value = value; }
}

static Node insert(Node node, int value) {
    if (node == null) return new Node(value);
    if (value < node.value) node.left = insert(node.left, value);
    else if (value > node.value) node.right = insert(node.right, value);
    return node;
}

static boolean contains(Node node, int value) {
    while (node != null && node.value != value) {
        node = value < node.value ? node.left : node.right;
    }
    return node != null;
}`,
      cpp: `struct Node {
    int value;
    std::unique_ptr<Node> left, right;
    explicit Node(int v) : value(v) {}
};

void insert(std::unique_ptr<Node>& node, int value) {
    if (!node) node = std::make_unique<Node>(value);
    else if (value < node->value) insert(node->left, value);
    else if (value > node->value) insert(node->right, value);
}

bool contains(const Node* node, int value) {
    while (node && node->value != value) {
        node = value < node->value ? node->left.get() : node->right.get();
    }
    return node != nullptr;
}`,
    },
  },
  {
    id: 'dfs', title: 'Depth-first search', topic: 'Graphs', difficulty: 'intermediate',
    explanation: 'Follow one path as far as it goes, then back up and try the next. An explicit stack replaces recursion, so deep graphs cannot overflow the call stack. The visited set is what stops cycles from looping forever.',
    concepts: ['stacks', 'visited set', 'adjacency lists'], time: 'O(V + E)', space: 'O(V + E)',
    refs: [wiki('Depth-first_search')],
    code: {
      python: `def dfs(graph, start):
    visited = set()
    order = []
    stack = [start]
    while stack:
        node = stack.pop()
        if node in visited:
            continue
        visited.add(node)
        order.append(node)
        for neighbor in reversed(graph[node]):
            stack.append(neighbor)
    return order`,
      javascript: `function dfs(graph, start) {
    const visited = new Set();
    const stack = [start];
    while (stack.length > 0) {
        const node = stack.pop();
        if (visited.has(node)) continue;
        visited.add(node);
        stack.push(...[...graph[node]].reverse());
    }
    return [...visited];
}`,
      java: `static List<Integer> dfs(List<List<Integer>> graph, int start) {
    Set<Integer> visited = new LinkedHashSet<>();
    Deque<Integer> stack = new ArrayDeque<>();
    stack.push(start);
    while (!stack.isEmpty()) {
        int node = stack.pop();
        if (!visited.add(node)) continue;
        List<Integer> next = graph.get(node);
        for (int i = next.size() - 1; i >= 0; i--) stack.push(next.get(i));
    }
    return new ArrayList<>(visited);
}`,
      cpp: `std::vector<int> dfs(const std::vector<std::vector<int>>& graph, int start) {
    std::vector<bool> visited(graph.size(), false);
    std::vector<int> order, stack = {start};
    while (!stack.empty()) {
        int node = stack.back();
        stack.pop_back();
        if (visited[node]) continue;
        visited[node] = true;
        order.push_back(node);
        const auto& next = graph[node];
        stack.insert(stack.end(), next.rbegin(), next.rend());
    }
    return order;
}`,
    },
  },
  {
    id: 'topological-sort', title: 'Topological sort (Kahn)', topic: 'Graphs', difficulty: 'advanced',
    explanation: 'Put tasks in an order that respects their dependencies. Count how many prerequisites each node still has, keep taking a node that has none, and lower the count of whatever depended on it. If some nodes are never taken, the graph has a cycle and no order exists.',
    concepts: ['in-degree', 'queues', 'cycle detection'], time: 'O(V + E)', space: 'O(V)',
    refs: [wiki('Topological_sorting')],
    code: {
      python: `from collections import deque

def topological_sort(graph):
    indegree = {node: 0 for node in graph}
    for targets in graph.values():
        for t in targets:
            indegree[t] += 1
    queue = deque(n for n, d in indegree.items() if d == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for t in graph[node]:
            indegree[t] -= 1
            if indegree[t] == 0:
                queue.append(t)
    if len(order) < len(graph):
        raise ValueError("cycle detected")
    return order`,
      javascript: `function topologicalSort(graph) {
    const indegree = graph.map(() => 0);
    for (const t of graph.flat()) indegree[t]++;
    const order = [];
    indegree.forEach((d, node) => { if (d === 0) order.push(node); });
    for (const node of order) {
        for (const t of graph[node]) {
            if (--indegree[t] === 0) order.push(t);
        }
    }
    if (order.length < graph.length) throw new Error("cycle detected");
    return order;
}`,
      java: `static List<Integer> topologicalSort(List<List<Integer>> graph) {
    int[] indegree = new int[graph.size()];
    for (List<Integer> targets : graph) for (int t : targets) indegree[t]++;
    Deque<Integer> queue = new ArrayDeque<>();
    for (int i = 0; i < indegree.length; i++) if (indegree[i] == 0) queue.add(i);
    List<Integer> order = new ArrayList<>();
    while (!queue.isEmpty()) {
        int node = queue.remove();
        order.add(node);
        for (int t : graph.get(node)) if (--indegree[t] == 0) queue.add(t);
    }
    if (order.size() < graph.size()) throw new IllegalArgumentException("cycle detected");
    return order;
}`,
      cpp: `std::vector<int> topologicalSort(const std::vector<std::vector<int>>& graph) {
    std::vector<int> indegree(graph.size(), 0), order;
    for (const auto& targets : graph)
        for (int t : targets) indegree[t]++;
    for (size_t i = 0; i < graph.size(); i++)
        if (indegree[i] == 0) order.push_back(i);
    for (size_t head = 0; head < order.size(); head++)
        for (int t : graph[order[head]])
            if (--indegree[t] == 0) order.push_back(t);
    if (order.size() < graph.size()) throw std::runtime_error("cycle detected");
    return order;
}`,
    },
  },
  {
    id: 'union-find', title: 'Union-find (disjoint sets)', topic: 'Data structures', difficulty: 'advanced',
    explanation: 'Keeps track of which items belong together. Each set is a tree named after its root; find flattens the path as it climbs, and union hangs the smaller tree under the larger. Together these make both operations practically constant. Kruskal’s spanning tree is built on it.',
    concepts: ['trees in arrays', 'path compression', 'union by size'], time: 'O(α(n)) amortized', space: 'O(n)',
    refs: [wiki('Disjoint-set_data_structure')],
    code: {
      python: `class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True`,
      javascript: `class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.size = new Array(n).fill(1);
    }

    find(x) {
        while (this.parent[x] !== x) {
            this.parent[x] = this.parent[this.parent[x]];
            x = this.parent[x];
        }
        return x;
    }

    union(a, b) {
        a = this.find(a);
        b = this.find(b);
        if (a === b) return false;
        if (this.size[a] < this.size[b]) [a, b] = [b, a];
        this.parent[b] = a;
        this.size[a] += this.size[b];
        return true;
    }
}`,
      java: `static class UnionFind {
    private final int[] parent, size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }

    int find(int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }

    boolean union(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
}`,
      rust: `struct UnionFind {
    parent: Vec<usize>,
    size: Vec<usize>,
}

impl UnionFind {
    fn new(n: usize) -> Self {
        UnionFind { parent: (0..n).collect(), size: vec![1; n] }
    }

    fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            self.parent[x] = self.parent[self.parent[x]];
            x = self.parent[x];
        }
        x
    }

    fn union(&mut self, a: usize, b: usize) -> bool {
        let (mut a, mut b) = (self.find(a), self.find(b));
        if a == b {
            return false;
        }
        if self.size[a] < self.size[b] {
            std::mem::swap(&mut a, &mut b);
        }
        self.parent[b] = a;
        self.size[a] += self.size[b];
        true
    }
}`,
    },
  },
  {
    id: 'edit-distance', title: 'Edit distance (Levenshtein)', topic: 'Dynamic programming', difficulty: 'expert',
    explanation: 'The fewest insertions, deletions and substitutions that turn one word into another. Each cell compares two prefixes and takes the cheapest of three neighbours, so only the previous row has to be kept. Spell checkers rank their suggestions this way.',
    concepts: ['2D table', 'rolling row', 'prefixes'], time: 'O(m · n)', space: 'O(n)',
    refs: [wiki('Levenshtein_distance')],
    code: {
      python: `def edit_distance(a, b):
    previous = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        current = [i]
        for j, cb in enumerate(b, 1):
            current.append(min(
                previous[j] + 1,
                current[j - 1] + 1,
                previous[j - 1] + (ca != cb),
            ))
        previous = current
    return previous[-1]`,
      javascript: `function editDistance(a, b) {
    let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        const current = [i];
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
        }
        previous = current;
    }
    return previous[b.length];
}`,
      java: `static int editDistance(String a, String b) {
    int[] previous = new int[b.length() + 1];
    for (int j = 0; j <= b.length(); j++) previous[j] = j;
    for (int i = 1; i <= a.length(); i++) {
        int[] current = new int[b.length() + 1];
        current[0] = i;
        for (int j = 1; j <= b.length(); j++) {
            int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
            int gap = Math.min(previous[j], current[j - 1]) + 1;
            current[j] = Math.min(gap, previous[j - 1] + cost);
        }
        previous = current;
    }
    return previous[b.length()];
}`,
      cpp: `int editDistance(const std::string& a, const std::string& b) {
    std::vector<int> previous(b.size() + 1), current(b.size() + 1);
    std::iota(previous.begin(), previous.end(), 0);
    for (size_t i = 1; i <= a.size(); i++) {
        current[0] = i;
        for (size_t j = 1; j <= b.size(); j++) {
            int cost = a[i - 1] == b[j - 1] ? 0 : 1;
            current[j] = std::min({previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost});
        }
        std::swap(previous, current);
    }
    return previous[b.size()];
}`,
    },
  },
  {
    id: 'n-queens', title: 'N queens (backtracking)', topic: 'Recursion', difficulty: 'expert',
    explanation: 'Place n queens so that none attacks another. Go row by row, try each free column, and undo the choice when the rest of the board cannot be completed. Squares on one diagonal share row − column or row + column, so three sets answer “is it attacked?” at once.',
    concepts: ['backtracking', 'pruning', 'sets'], time: 'O(n!)', space: 'O(n)',
    refs: [wiki('Eight_queens_puzzle')],
    code: {
      python: `def count_queens(n, row=0, cols=(), diag1=(), diag2=()):
    if row == n:
        return 1
    total = 0
    for col in range(n):
        if col in cols or row - col in diag1 or row + col in diag2:
            continue
        total += count_queens(
            n, row + 1, (*cols, col), (*diag1, row - col), (*diag2, row + col)
        )
    return total`,
      javascript: `function countQueens(n) {
    const cols = new Set(), diag1 = new Set(), diag2 = new Set();
    const place = (row) => {
        if (row === n) return 1;
        let total = 0;
        for (let col = 0; col < n; col++) {
            if (cols.has(col) || diag1.has(row - col) || diag2.has(row + col)) continue;
            cols.add(col); diag1.add(row - col); diag2.add(row + col);
            total += place(row + 1);
            cols.delete(col); diag1.delete(row - col); diag2.delete(row + col);
        }
        return total;
    };
    return place(0);
}`,
      java: `static int countQueens(int n, int row, int[] queens) {
    if (row == n) return 1;
    int total = 0;
    for (int col = 0; col < n; col++) {
        boolean safe = true;
        for (int r = 0; r < row && safe; r++) {
            safe = queens[r] != col && Math.abs(queens[r] - col) != row - r;
        }
        if (!safe) continue;
        queens[row] = col;
        total += countQueens(n, row + 1, queens);
    }
    return total;
}`,
      c: `int count_queens(int n, unsigned cols, unsigned left, unsigned right) {
    unsigned full = (1u << n) - 1;
    if (cols == full) return 1;
    int total = 0;
    unsigned open = full & ~(cols | left | right);
    while (open) {
        unsigned bit = open & -open;
        open ^= bit;
        total += count_queens(n, cols | bit, (left | bit) << 1, (right | bit) >> 1);
    }
    return total;
}`,
    },
  },
  {
    id: 'is-prime', title: 'Prime test by trial division', topic: 'Math', difficulty: 'beginner',
    explanation: 'A number is prime when nothing between 2 and its square root divides it. Going further is pointless: if n = a × b, one of the two factors is at most √n. Testing 2 first lets the loop skip every even number.',
    concepts: ['loops', 'modulo operator', 'early return'], time: 'O(√n)', space: 'O(1)',
    refs: [wiki('Trial_division')],
    code: {
      python: `def is_prime(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d += 2
    return True`,
      javascript: `function isPrime(n) {
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (let d = 3; d * d <= n; d += 2) {
        if (n % d === 0) return false;
    }
    return true;
}`,
      java: `static boolean isPrime(int n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;
    for (int d = 3; (long) d * d <= n; d += 2) {
        if (n % d == 0) return false;
    }
    return true;
}`,
      c: `bool is_prime(int n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;
    for (int d = 3; d <= n / d; d += 2) {
        if (n % d == 0) return false;
    }
    return true;
}`,
      rust: `fn is_prime(n: u64) -> bool {
    if n < 2 {
        return false;
    }
    (2..).take_while(|d| d * d <= n).all(|d| n % d != 0)
}`,
    },
  },
  {
    id: 'fast-power', title: 'Fast exponentiation', topic: 'Math', difficulty: 'intermediate',
    explanation: 'Computing x^n with n multiplications is wasteful. Squaring the base while halving the exponent needs only about log n steps: whenever the current bit of n is 1, multiply the result by the current power. With a modulus, this is the core of RSA.',
    concepts: ['binary representation', 'invariants', 'modular arithmetic'], time: 'O(log n)', space: 'O(1)',
    refs: [wiki('Exponentiation_by_squaring')],
    code: {
      python: `def power_mod(base, exponent, modulus):
    result = 1 % modulus
    base %= modulus
    while exponent > 0:
        if exponent % 2 == 1:
            result = result * base % modulus
        base = base * base % modulus
        exponent //= 2
    return result`,
      javascript: `function powerMod(base, exponent, modulus) {
    let result = 1n % modulus;
    base %= modulus;
    while (exponent > 0n) {
        if (exponent & 1n) result = (result * base) % modulus;
        base = (base * base) % modulus;
        exponent >>= 1n;
    }
    return result;
}`,
      java: `static long powerMod(long base, long exponent, int modulus) {
    long result = 1 % modulus;
    base %= modulus;
    while (exponent > 0) {
        if ((exponent & 1) == 1) result = result * base % modulus;
        base = base * base % modulus;
        exponent >>= 1;
    }
    return result;
}`,
      c: `uint64_t power_mod(uint64_t base, uint64_t exponent, uint32_t modulus) {
    uint64_t result = 1 % modulus;
    base %= modulus;
    while (exponent > 0) {
        if (exponent & 1) result = result * base % modulus;
        base = base * base % modulus;
        exponent >>= 1;
    }
    return result;
}`,
    },
  },
  {
    id: 'palindrome', title: 'Palindrome check', topic: 'Strings', difficulty: 'beginner',
    explanation: 'Two markers start at the ends of the text and walk towards each other. As soon as two letters differ, the text is not a palindrome. No reversed copy is needed, so the extra memory stays constant.',
    concepts: ['two pointers', 'early return'], time: 'O(n)', space: 'O(1)',
    refs: [wiki('Palindrome')],
    code: {
      python: `def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True`,
      javascript: `function isPalindrome(text) {
    let left = 0;
    let right = text.length - 1;
    while (left < right) {
        if (text[left++] !== text[right--]) return false;
    }
    return true;
}`,
      java: `static boolean isPalindrome(String text) {
    int left = 0, right = text.length() - 1;
    while (left < right) {
        if (text.charAt(left++) != text.charAt(right--)) return false;
    }
    return true;
}`,
      c: `bool is_palindrome(const char *text) {
    size_t left = 0, right = strlen(text);
    while (left < right) {
        if (text[left++] != text[--right]) return false;
    }
    return true;
}`,
      rust: `fn is_palindrome(text: &str) -> bool {
    let chars: Vec<char> = text.chars().collect();
    let n = chars.len();
    (0..n / 2).all(|i| chars[i] == chars[n - 1 - i])
}`,
    },
  },
  {
    id: 'anagrams', title: 'Group anagrams', topic: 'Strings', difficulty: 'beginner',
    explanation: 'Two words are anagrams when their sorted letters are the same. Use the sorted letters as the key of a map, and every word falls into the right group by itself.',
    concepts: ['hash maps', 'canonical keys', 'sorting letters'], time: 'O(n · k log k)', space: 'O(n · k)',
    refs: [wiki('Anagram')],
    code: {
      python: `def group_anagrams(words):
    groups = {}
    for word in words:
        key = "".join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())`,
      javascript: `function groupAnagrams(words) {
    const groups = new Map();
    for (const word of words) {
        const key = [...word].sort().join("");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(word);
    }
    return [...groups.values()];
}`,
      java: `static List<List<String>> groupAnagrams(List<String> words) {
    Map<String, List<String>> groups = new LinkedHashMap<>();
    for (String word : words) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(word);
    }
    return new ArrayList<>(groups.values());
}`,
      cpp: `std::vector<std::vector<std::string>> groupAnagrams(const std::vector<std::string>& words) {
    std::map<std::string, std::vector<std::string>> groups;
    for (const auto& word : words) {
        std::string key = word;
        std::sort(key.begin(), key.end());
        groups[key].push_back(word);
    }
    std::vector<std::vector<std::string>> result;
    for (auto& entry : groups) result.push_back(std::move(entry.second));
    return result;
}`,
    },
  },
  {
    id: 'caesar', title: 'Caesar cipher', topic: 'Strings', difficulty: 'beginner',
    explanation: 'Shift every letter by a fixed number of places and wrap around after z. Decoding is the same function with the opposite shift. With only 25 possible keys it protects nothing today, but it shows how letters become numbers and back.',
    concepts: ['character codes', 'modular arithmetic'], time: 'O(n)', space: 'O(n)',
    refs: [wiki('Caesar_cipher')],
    code: {
      python: `def caesar(text, shift):
    result = []
    for ch in text:
        if "a" <= ch <= "z":
            result.append(chr((ord(ch) - ord("a") + shift) % 26 + ord("a")))
        elif "A" <= ch <= "Z":
            result.append(chr((ord(ch) - ord("A") + shift) % 26 + ord("A")))
        else:
            result.append(ch)
    return "".join(result)`,
      javascript: `function caesar(text, shift) {
    return text.replace(/[a-z]/gi, (ch) => {
        const base = ch <= "Z" ? 65 : 97;
        const offset = (ch.charCodeAt(0) - base + shift) % 26;
        return String.fromCharCode(((offset + 26) % 26) + base);
    });
}`,
      java: `static String caesar(String text, int shift) {
    StringBuilder result = new StringBuilder();
    for (char ch : text.toCharArray()) {
        if (ch >= 'a' && ch <= 'z') ch = (char) (Math.floorMod(ch - 'a' + shift, 26) + 'a');
        else if (ch >= 'A' && ch <= 'Z') ch = (char) (Math.floorMod(ch - 'A' + shift, 26) + 'A');
        result.append(ch);
    }
    return result.toString();
}`,
      c: `void caesar(char *text, int shift) {
    shift = (shift % 26 + 26) % 26;
    for (; *text; text++) {
        if (*text >= 'a' && *text <= 'z') *text = (*text - 'a' + shift) % 26 + 'a';
        else if (*text >= 'A' && *text <= 'Z') *text = (*text - 'A' + shift) % 26 + 'A';
    }
}`,
    },
  },
  {
    id: 'run-length', title: 'Run-length encoding', topic: 'Strings', difficulty: 'intermediate',
    explanation: 'Replace each run of equal characters by its length and the character: “aaab” becomes “3a1b”. It is the simplest form of compression, good for simple images and useless for ordinary text, which it makes longer.',
    concepts: ['nested loops', 'grouping', 'compression'], time: 'O(n)', space: 'O(n)',
    refs: [wiki('Run-length_encoding')],
    code: {
      python: `def encode(text):
    parts = []
    i = 0
    while i < len(text):
        j = i
        while j < len(text) and text[j] == text[i]:
            j += 1
        parts.append(f"{j - i}{text[i]}")
        i = j
    return "".join(parts)`,
      javascript: `function encode(text) {
    let result = "";
    for (let i = 0, j = 0; i < text.length; i = j) {
        while (j < text.length && text[j] === text[i]) j++;
        result += \`\${j - i}\${text[i]}\`;
    }
    return result;
}`,
      java: `static String encode(String text) {
    StringBuilder result = new StringBuilder();
    for (int i = 0, j = 0; i < text.length(); i = j) {
        while (j < text.length() && text.charAt(j) == text.charAt(i)) j++;
        result.append(j - i).append(text.charAt(i));
    }
    return result.toString();
}`,
      rust: `fn encode(text: &str) -> String {
    let mut result = String::new();
    let mut chars = text.chars().peekable();
    while let Some(ch) = chars.next() {
        let mut count = 1;
        while chars.next_if_eq(&ch).is_some() {
            count += 1;
        }
        result.push_str(&format!("{}{}", count, ch));
    }
    result
}`,
    },
  },
  {
    id: 'kmp', title: 'Knuth-Morris-Pratt search', topic: 'Strings', difficulty: 'expert',
    explanation: 'Find a pattern without ever moving backwards in the text. A table stores, for each prefix of the pattern, how much of its beginning is also its end; after a mismatch, that much is already matched, so the search continues from there.',
    concepts: ['prefix function', 'amortized analysis', 'string matching'], time: 'O(n + m)', space: 'O(m)',
    refs: [wiki('Knuth–Morris–Pratt_algorithm')],
    code: {
      python: `def prefix_table(pattern):
    table = [0] * len(pattern)
    k = 0
    for i in range(1, len(pattern)):
        while k > 0 and pattern[i] != pattern[k]:
            k = table[k - 1]
        if pattern[i] == pattern[k]:
            k += 1
        table[i] = k
    return table

def kmp_search(text, pattern):
    if not pattern:
        return 0
    table = prefix_table(pattern)
    k = 0
    for i, ch in enumerate(text):
        while k > 0 and ch != pattern[k]:
            k = table[k - 1]
        if ch == pattern[k]:
            k += 1
        if k == len(pattern):
            return i - k + 1
    return -1`,
      javascript: `function prefixTable(pattern) {
    const table = [0];
    for (let i = 1, k = 0; i < pattern.length; i++) {
        while (k > 0 && pattern[i] !== pattern[k]) k = table[k - 1];
        if (pattern[i] === pattern[k]) k++;
        table[i] = k;
    }
    return table;
}

function kmpSearch(text, pattern) {
    if (!pattern) return 0;
    const table = prefixTable(pattern);
    for (let i = 0, k = 0; i < text.length; i++) {
        while (k > 0 && text[i] !== pattern[k]) k = table[k - 1];
        if (text[i] === pattern[k]) k++;
        if (k === pattern.length) return i - k + 1;
    }
    return -1;
}`,
      java: `static int[] prefixTable(String pattern) {
    int[] table = new int[pattern.length()];
    for (int i = 1, k = 0; i < table.length; i++) {
        while (k > 0 && pattern.charAt(i) != pattern.charAt(k)) k = table[k - 1];
        if (pattern.charAt(i) == pattern.charAt(k)) k++;
        table[i] = k;
    }
    return table;
}

static int kmpSearch(String text, String pattern) {
    if (pattern.isEmpty()) return 0;
    int[] table = prefixTable(pattern);
    for (int i = 0, k = 0; i < text.length(); i++) {
        while (k > 0 && text.charAt(i) != pattern.charAt(k)) k = table[k - 1];
        if (text.charAt(i) == pattern.charAt(k)) k++;
        if (k == table.length) return i - k + 1;
    }
    return -1;
}`,
    },
  },
  {
    id: 'trie', title: 'Trie (prefix tree)', topic: 'Data structures', difficulty: 'intermediate',
    explanation: 'Words that begin alike share the same path from the root, one letter per node. Looking up a word or a prefix takes as many steps as it has letters, however many words are stored. Autocomplete works this way.',
    concepts: ['trees', 'hash maps', 'prefixes'], time: 'O(k) per word', space: 'O(total letters)',
    refs: [wiki('Trie')],
    code: {
      python: `class Trie:
    def __init__(self):
        self.children = {}
        self.is_word = False

    def insert(self, word):
        node = self
        for ch in word:
            node = node.children.setdefault(ch, Trie())
        node.is_word = True

    def find(self, prefix):
        node = self
        for ch in prefix:
            if ch not in node.children:
                return None
            node = node.children[ch]
        return node

    def contains(self, word):
        node = self.find(word)
        return node is not None and node.is_word`,
      javascript: `class Trie {
    children = new Map();
    isWord = false;

    insert(word) {
        let node = this;
        for (const ch of word) {
            if (!node.children.has(ch)) node.children.set(ch, new Trie());
            node = node.children.get(ch);
        }
        node.isWord = true;
    }

    find(prefix) {
        let node = this;
        for (const ch of prefix) node = node?.children.get(ch);
        return node;
    }

    contains(word) {
        return this.find(word)?.isWord ?? false;
    }
}`,
      java: `static class Trie {
    private final Map<Character, Trie> children = new HashMap<>();
    private boolean isWord;

    void insert(String word) {
        Trie node = this;
        for (char ch : word.toCharArray()) {
            node = node.children.computeIfAbsent(ch, k -> new Trie());
        }
        node.isWord = true;
    }

    boolean contains(String word) {
        Trie node = this;
        for (char ch : word.toCharArray()) {
            node = node.children.get(ch);
            if (node == null) return false;
        }
        return node.isWord;
    }
}`,
    },
  },
  {
    id: 'selection-sort', title: 'Selection sort', topic: 'Sorting', difficulty: 'beginner',
    explanation: 'Find the smallest remaining element and swap it to the front, then repeat with the rest. It always makes the same number of comparisons, sorted input or not, but never more than n − 1 swaps.',
    concepts: ['nested loops', 'swapping', 'in-place'], time: 'O(n²)', space: 'O(1)',
    refs: [wiki('Selection_sort')],
    code: {
      python: `def selection_sort(items):
    for i in range(len(items) - 1):
        smallest = i
        for j in range(i + 1, len(items)):
            if items[j] < items[smallest]:
                smallest = j
        items[i], items[smallest] = items[smallest], items[i]`,
      javascript: `function selectionSort(items) {
    for (let i = 0; i < items.length - 1; i++) {
        let smallest = i;
        for (let j = i + 1; j < items.length; j++) {
            if (items[j] < items[smallest]) smallest = j;
        }
        [items[i], items[smallest]] = [items[smallest], items[i]];
    }
}`,
      java: `static void selectionSort(int[] items) {
    for (int i = 0; i < items.length - 1; i++) {
        int smallest = i;
        for (int j = i + 1; j < items.length; j++) {
            if (items[j] < items[smallest]) smallest = j;
        }
        int t = items[i];
        items[i] = items[smallest];
        items[smallest] = t;
    }
}`,
      c: `void selection_sort(int *items, int n) {
    for (int i = 0; i < n - 1; i++) {
        int smallest = i;
        for (int j = i + 1; j < n; j++) {
            if (items[j] < items[smallest]) smallest = j;
        }
        int t = items[i];
        items[i] = items[smallest];
        items[smallest] = t;
    }
}`,
    },
  },
  {
    id: 'counting-sort', title: 'Counting sort', topic: 'Sorting', difficulty: 'intermediate',
    explanation: 'When the values are small whole numbers, there is no need to compare them. Count how often each one occurs, then write them back in order. That beats n log n, as long as the largest value k is not much bigger than n.',
    concepts: ['counting', 'non-comparison sorting', 'array as a map'], time: 'O(n + k)', space: 'O(k)',
    refs: [wiki('Counting_sort')],
    code: {
      python: `def counting_sort(items):
    counts = [0] * (max(items, default=0) + 1)
    for x in items:
        counts[x] += 1
    result = []
    for value, count in enumerate(counts):
        result.extend([value] * count)
    return result`,
      javascript: `function countingSort(items) {
    const counts = new Array(Math.max(0, ...items) + 1).fill(0);
    for (const x of items) counts[x]++;
    return counts.flatMap((count, value) => new Array(count).fill(value));
}`,
      java: `static void countingSort(int[] items, int max) {
    int[] counts = new int[max + 1];
    for (int x : items) counts[x]++;
    int i = 0;
    for (int value = 0; value <= max; value++) {
        while (counts[value]-- > 0) items[i++] = value;
    }
}`,
      rust: `fn counting_sort(items: &[usize]) -> Vec<usize> {
    let max = items.iter().copied().max().unwrap_or(0);
    let mut counts = vec![0; max + 1];
    for &x in items {
        counts[x] += 1;
    }
    let mut result = Vec::with_capacity(items.len());
    for (value, &count) in counts.iter().enumerate() {
        result.extend(std::iter::repeat(value).take(count));
    }
    result
}`,
    },
  },
  {
    id: 'heap-sort', title: 'Heapsort', topic: 'Sorting', difficulty: 'advanced',
    explanation: 'Arrange the array as a heap, a tree in which every parent is at least as large as its children. The largest element is then at the front: swap it to the end, shrink the heap and let the new root sink to its place. It stays n log n even in the worst case.',
    concepts: ['heaps', 'trees in arrays', 'in-place'], time: 'O(n log n)', space: 'O(1)',
    refs: [wiki('Heapsort')],
    code: {
      python: `def sift_down(items, root, size):
    while 2 * root + 1 < size:
        child = 2 * root + 1
        if child + 1 < size and items[child + 1] > items[child]:
            child += 1
        if items[root] >= items[child]:
            return
        items[root], items[child] = items[child], items[root]
        root = child

def heap_sort(items):
    n = len(items)
    for i in reversed(range(n // 2)):
        sift_down(items, i, n)
    for end in range(n - 1, 0, -1):
        items[0], items[end] = items[end], items[0]
        sift_down(items, 0, end)`,
      javascript: `function siftDown(items, root, size) {
    while (2 * root + 1 < size) {
        let child = 2 * root + 1;
        if (child + 1 < size && items[child + 1] > items[child]) child++;
        if (items[root] >= items[child]) return;
        [items[root], items[child]] = [items[child], items[root]];
        root = child;
    }
}

function heapSort(items) {
    const n = items.length;
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(items, i, n);
    for (let end = n - 1; end > 0; end--) {
        [items[0], items[end]] = [items[end], items[0]];
        siftDown(items, 0, end);
    }
}`,
      java: `static void siftDown(int[] items, int root, int size) {
    while (2 * root + 1 < size) {
        int child = 2 * root + 1;
        if (child + 1 < size && items[child + 1] > items[child]) child++;
        if (items[root] >= items[child]) return;
        int t = items[root];
        items[root] = items[child];
        items[child] = t;
        root = child;
    }
}

static void heapSort(int[] items) {
    for (int i = items.length / 2 - 1; i >= 0; i--) siftDown(items, i, items.length);
    for (int end = items.length - 1; end > 0; end--) {
        int t = items[0];
        items[0] = items[end];
        items[end] = t;
        siftDown(items, 0, end);
    }
}`,
      cpp: `void heapSort(std::vector<int>& items) {
    std::make_heap(items.begin(), items.end());
    for (auto end = items.end(); end != items.begin(); --end) {
        std::pop_heap(items.begin(), end);
    }
}`,
    },
  },
  {
    id: 'quickselect', title: 'Quickselect', topic: 'Searching', difficulty: 'advanced',
    explanation: 'Find the k-th smallest element without sorting everything. Partition around a random pivot as quicksort does, then continue only in the part that contains position k. The other part never needs to be sorted.',
    concepts: ['partitioning', 'randomization', 'selection'], time: 'O(n) average, O(n²) worst', space: 'O(1)',
    refs: [wiki('Quickselect')],
    code: {
      python: `import random

def quickselect(items, k):
    low, high = 0, len(items) - 1
    while True:
        pivot_index = random.randint(low, high)
        items[pivot_index], items[high] = items[high], items[pivot_index]
        store = low
        for i in range(low, high):
            if items[i] < items[high]:
                items[i], items[store] = items[store], items[i]
                store += 1
        items[store], items[high] = items[high], items[store]
        if store == k:
            return items[store]
        if store < k:
            low = store + 1
        else:
            high = store - 1`,
      javascript: `function quickselect(items, k) {
    const swap = (a, b) => { [items[a], items[b]] = [items[b], items[a]]; };
    let low = 0;
    let high = items.length - 1;
    while (true) {
        swap(low + Math.floor(Math.random() * (high - low + 1)), high);
        let store = low;
        for (let i = low; i < high; i++) {
            if (items[i] < items[high]) swap(i, store++);
        }
        swap(store, high);
        if (store === k) return items[store];
        if (store < k) low = store + 1;
        else high = store - 1;
    }
}`,
      java: `static void swap(int[] items, int a, int b) {
    int t = items[a];
    items[a] = items[b];
    items[b] = t;
}

static int quickselect(int[] items, int k) {
    int low = 0, high = items.length - 1;
    while (true) {
        swap(items, low + (int) (Math.random() * (high - low + 1)), high);
        int store = low;
        for (int i = low; i < high; i++) {
            if (items[i] < items[high]) swap(items, i, store++);
        }
        swap(items, store, high);
        if (store == k) return items[store];
        if (store < k) low = store + 1;
        else high = store - 1;
    }
}`,
    },
  },
  {
    id: 'lower-bound', title: 'Lower bound', topic: 'Searching', difficulty: 'intermediate',
    explanation: 'A binary search that finds the first position whose value is not smaller than the target, even when the target is missing or repeated. That is where a new element belongs to keep the list sorted.',
    concepts: ['binary search', 'half-open ranges', 'invariants'], time: 'O(log n)', space: 'O(1)',
    refs: [wiki('Binary_search')],
    code: {
      python: `def lower_bound(items, target):
    low, high = 0, len(items)
    while low < high:
        mid = (low + high) // 2
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low`,
      javascript: `function lowerBound(items, target) {
    let low = 0;
    let high = items.length;
    while (low < high) {
        const mid = (low + high) >>> 1;
        if (items[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
      java: `static int lowerBound(int[] items, int target) {
    int low = 0, high = items.length;
    while (low < high) {
        int mid = (low + high) >>> 1;
        if (items[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
      cpp: `int lowerBound(const std::vector<int>& items, int target) {
    int low = 0, high = items.size();
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (items[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
    },
  },
  {
    id: 'rotated-search', title: 'Search in a rotated array', topic: 'Searching', difficulty: 'advanced',
    explanation: 'A sorted list was cut in two and the halves were swapped, as in 4 5 6 1 2 3. Around any middle, at least one side is still sorted, and a sorted side tells you at once whether it can contain the target. So half the list still disappears at every step.',
    concepts: ['binary search', 'case analysis'], time: 'O(log n)', space: 'O(1)',
    refs: [wiki('Binary_search')],
    code: {
      python: `def search_rotated(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[low] <= items[mid]:
            if items[low] <= target < items[mid]:
                high = mid - 1
            else:
                low = mid + 1
        elif items[mid] < target <= items[high]:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      javascript: `function searchRotated(items, target) {
    let low = 0;
    let high = items.length - 1;
    while (low <= high) {
        const mid = (low + high) >> 1;
        if (items[mid] === target) return mid;
        if (items[low] <= items[mid]) {
            if (items[low] <= target && target < items[mid]) high = mid - 1;
            else low = mid + 1;
        } else if (items[mid] < target && target <= items[high]) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`,
      java: `static int searchRotated(int[] items, int target) {
    int low = 0, high = items.length - 1;
    while (low <= high) {
        int mid = (low + high) >>> 1;
        if (items[mid] == target) return mid;
        if (items[low] <= items[mid]) {
            if (items[low] <= target && target < items[mid]) high = mid - 1;
            else low = mid + 1;
        } else if (items[mid] < target && target <= items[high]) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`,
    },
  },
  {
    id: 'queue-two-stacks', title: 'Queue from two stacks', topic: 'Data structures', difficulty: 'beginner',
    explanation: 'New items go on one stack. When the other one is empty, pour everything over: that reverses the order, so the oldest item ends up on top. Each item is moved at most once, which makes the average cost constant.',
    concepts: ['stacks', 'queues', 'amortized cost'], time: 'O(1) amortized', space: 'O(n)',
    refs: [wiki('Queue_(abstract_data_type)')],
    code: {
      python: `class Queue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def push(self, item):
        self.inbox.append(item)

    def pop(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox.pop()`,
      javascript: `class Queue {
    inbox = [];
    outbox = [];

    push(item) {
        this.inbox.push(item);
    }

    pop() {
        if (this.outbox.length === 0) {
            while (this.inbox.length > 0) this.outbox.push(this.inbox.pop());
        }
        return this.outbox.pop();
    }
}`,
      java: `static class TwoStackQueue<T> {
    private final Deque<T> inbox = new ArrayDeque<>();
    private final Deque<T> outbox = new ArrayDeque<>();

    void add(T item) {
        inbox.push(item);
    }

    T remove() {
        if (outbox.isEmpty()) {
            while (!inbox.isEmpty()) outbox.push(inbox.pop());
        }
        return outbox.pop();
    }
}`,
      rust: `struct Queue<T> {
    inbox: Vec<T>,
    outbox: Vec<T>,
}

impl<T> Queue<T> {
    fn new() -> Self {
        Queue { inbox: Vec::new(), outbox: Vec::new() }
    }

    fn push(&mut self, item: T) {
        self.inbox.push(item);
    }

    fn pop(&mut self) -> Option<T> {
        if self.outbox.is_empty() {
            self.outbox.extend(self.inbox.drain(..).rev());
        }
        self.outbox.pop()
    }
}`,
    },
  },
  {
    id: 'list-cycle', title: 'Cycle detection (tortoise and hare)', topic: 'Data structures', difficulty: 'intermediate',
    explanation: 'One pointer moves one step at a time, the other two. If the list ends, the fast one gets there; if it loops, the fast one gains one step per turn and must catch the slow one. No visited set is needed.',
    concepts: ['linked lists', 'two pointers', 'constant memory'], time: 'O(n)', space: 'O(1)',
    refs: [wiki('Cycle_detection')],
    code: {
      python: `def has_cycle(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
      javascript: `function hasCycle(head) {
    let slow = head;
    let fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) return true;
    }
    return false;
}`,
      java: `static boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
      c: `bool has_cycle(const struct node *head) {
    const struct node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`,
    },
  },
  {
    id: 'lru-cache', title: 'LRU cache', topic: 'Data structures', difficulty: 'expert',
    explanation: 'A cache with limited room that throws out whatever was used least recently. An ordered map does both jobs: lookup by key, and memory of the order. Every use moves the entry to the end, so the oldest one is always at the front.',
    concepts: ['ordered maps', 'eviction', 'caching'], time: 'O(1) per operation', space: 'O(capacity)',
    refs: [wiki('Cache_replacement_policies')],
    code: {
      python: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()

    def get(self, key, default=None):
        if key not in self.items:
            return default
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)`,
      javascript: `class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.items = new Map();
    }

    get(key) {
        if (!this.items.has(key)) return undefined;
        const value = this.items.get(key);
        this.items.delete(key);
        this.items.set(key, value);
        return value;
    }

    put(key, value) {
        this.items.delete(key);
        this.items.set(key, value);
        if (this.items.size > this.capacity) {
            this.items.delete(this.items.keys().next().value);
        }
    }
}`,
      java: `static class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LRUCache(int capacity) {
        super(16, 0.75f, true);
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}`,
    },
  },
  {
    id: 'coin-change', title: 'Coin change', topic: 'Dynamic programming', difficulty: 'intermediate',
    explanation: 'The fewest coins that make a given amount. Always taking the largest coin can fail: for 6 with coins 1, 3 and 4 it gives 4 + 1 + 1 instead of 3 + 3. Building every smaller amount first and adding one coin to the best of them is always right.',
    concepts: ['bottom-up table', 'greedy vs optimal', 'subproblems'], time: 'O(amount · coins)', space: 'O(amount)',
    refs: [wiki('Change-making_problem')],
    code: {
      python: `def min_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)
    return best[amount] if best[amount] != float("inf") else -1`,
      javascript: `function minCoins(coins, amount) {
    const best = new Array(amount + 1).fill(Infinity);
    best[0] = 0;
    for (const coin of coins) {
        for (let total = coin; total <= amount; total++) {
            best[total] = Math.min(best[total], best[total - coin] + 1);
        }
    }
    return best[amount] === Infinity ? -1 : best[amount];
}`,
      java: `static int minCoins(int[] coins, int amount) {
    int[] best = new int[amount + 1];
    Arrays.fill(best, amount + 1);
    best[0] = 0;
    for (int coin : coins) {
        for (int total = coin; total <= amount; total++) {
            best[total] = Math.min(best[total], best[total - coin] + 1);
        }
    }
    return best[amount] > amount ? -1 : best[amount];
}`,
      cpp: `int minCoins(const std::vector<int>& coins, int amount) {
    std::vector<int> best(amount + 1, amount + 1);
    best[0] = 0;
    for (int coin : coins) {
        for (int total = coin; total <= amount; total++) {
            best[total] = std::min(best[total], best[total - coin] + 1);
        }
    }
    return best[amount] > amount ? -1 : best[amount];
}`,
    },
  },
  {
    id: 'lis', title: 'Longest increasing subsequence', topic: 'Dynamic programming', difficulty: 'advanced',
    explanation: 'Keep, for every length, the smallest value that can end an increasing sequence of that length. This list is always sorted, so each new number finds its place by binary search: it either extends the longest sequence or lowers one of the endings.',
    concepts: ['binary search', 'patience sorting', 'invariants'], time: 'O(n log n)', space: 'O(n)',
    refs: [wiki('Longest_increasing_subsequence')],
    code: {
      python: `from bisect import bisect_left

def longest_increasing(nums):
    tails = []
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`,
      javascript: `function longestIncreasing(nums) {
    const tails = [];
    for (const x of nums) {
        let low = 0;
        let high = tails.length;
        while (low < high) {
            const mid = (low + high) >> 1;
            if (tails[mid] < x) low = mid + 1;
            else high = mid;
        }
        tails[low] = x;
    }
    return tails.length;
}`,
      java: `static int longestIncreasing(int[] nums) {
    int[] tails = new int[nums.length];
    int size = 0;
    for (int x : nums) {
        int i = Arrays.binarySearch(tails, 0, size, x);
        if (i < 0) i = -i - 1;
        tails[i] = x;
        if (i == size) size++;
    }
    return size;
}`,
      cpp: `int longestIncreasing(const std::vector<int>& nums) {
    std::vector<int> tails;
    for (int x : nums) {
        auto it = std::lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}`,
    },
  },
  {
    id: 'lcs', title: 'Longest common subsequence', topic: 'Dynamic programming', difficulty: 'advanced',
    explanation: 'The longest series of letters that appears in both texts in the same order, with gaps allowed. Equal letters extend the best result without them; otherwise drop one letter from either side and keep the better answer. diff and git compare files with the same idea.',
    concepts: ['2D table', 'prefixes', 'overlapping subproblems'], time: 'O(m · n)', space: 'O(m · n)',
    refs: [wiki('Longest_common_subsequence')],
    code: {
      python: `def lcs_length(a, b):
    table = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                table[i][j] = table[i - 1][j - 1] + 1
            else:
                table[i][j] = max(table[i - 1][j], table[i][j - 1])
    return table[-1][-1]`,
      javascript: `function lcsLength(a, b) {
    const table = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            table[i][j] = a[i - 1] === b[j - 1]
                ? table[i - 1][j - 1] + 1
                : Math.max(table[i - 1][j], table[i][j - 1]);
        }
    }
    return table[a.length][b.length];
}`,
      java: `static int lcsLength(String a, String b) {
    int[][] table = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            table[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                ? table[i - 1][j - 1] + 1
                : Math.max(table[i - 1][j], table[i][j - 1]);
        }
    }
    return table[a.length()][b.length()];
}`,
    },
  },
  {
    id: 'permutations', title: 'Permutations', topic: 'Recursion', difficulty: 'intermediate',
    explanation: 'Fix each element in turn at the current position and let the recursion arrange the rest. Swapping back afterwards restores the list, so all n! orders come out of a single array.',
    concepts: ['backtracking', 'swapping', 'factorial growth'], time: 'O(n · n!)', space: 'O(n)',
    refs: [wiki('Permutation')],
    code: {
      python: `def permutations(items, start=0):
    if start >= len(items) - 1:
        yield list(items)
        return
    for i in range(start, len(items)):
        items[start], items[i] = items[i], items[start]
        yield from permutations(items, start + 1)
        items[start], items[i] = items[i], items[start]`,
      javascript: `function permutations(items) {
    if (items.length <= 1) return [items];
    return items.flatMap((item, i) => {
        const rest = [...items.slice(0, i), ...items.slice(i + 1)];
        return permutations(rest).map((tail) => [item, ...tail]);
    });
}`,
      java: `static void permute(int[] items, int start, List<int[]> out) {
    if (start >= items.length - 1) {
        out.add(items.clone());
        return;
    }
    for (int i = start; i < items.length; i++) {
        int t = items[start];
        items[start] = items[i];
        items[i] = t;
        permute(items, start + 1, out);
        items[i] = items[start];
        items[start] = t;
    }
}`,
      cpp: `void permute(std::vector<int>& items, size_t start, std::vector<std::vector<int>>& out) {
    if (start + 1 >= items.size()) {
        out.push_back(items);
        return;
    }
    for (size_t i = start; i < items.size(); i++) {
        std::swap(items[start], items[i]);
        permute(items, start + 1, out);
        std::swap(items[start], items[i]);
    }
}`,
    },
  },
  {
    id: 'subsets', title: 'All subsets', topic: 'Recursion', difficulty: 'beginner',
    explanation: 'Every element is either in a subset or not, so n elements give 2^n subsets. Take the subsets of the rest, and add a copy of each that also contains the first element.',
    concepts: ['recursion', 'include or exclude', 'exponential growth'], time: 'O(n · 2^n)', space: 'O(n · 2^n)',
    refs: [wiki('Power_set')],
    code: {
      python: `def subsets(items):
    if not items:
        return [[]]
    rest = subsets(items[1:])
    return rest + [[items[0]] + s for s in rest]`,
      javascript: `function subsets(items) {
    if (items.length === 0) return [[]];
    const [first, ...others] = items;
    const rest = subsets(others);
    return [...rest, ...rest.map((s) => [first, ...s])];
}`,
      java: `static List<List<Integer>> subsets(int[] items) {
    List<List<Integer>> result = new ArrayList<>();
    for (int mask = 0; mask < (1 << items.length); mask++) {
        List<Integer> subset = new ArrayList<>();
        for (int i = 0; i < items.length; i++) {
            if ((mask >> i & 1) == 1) subset.add(items[i]);
        }
        result.add(subset);
    }
    return result;
}`,
    },
  },
  {
    id: 'flood-fill', title: 'Flood fill', topic: 'Graphs', difficulty: 'beginner',
    explanation: 'The paint bucket of every drawing program. Recolor a cell, then do the same to its four neighbours as long as they have the old color. A cell that already has the new color stops the spread, so nothing is visited twice.',
    concepts: ['grids as graphs', 'recursion', 'bounds checks'], time: 'O(cells)', space: 'O(cells)',
    refs: [wiki('Flood_fill')],
    code: {
      python: `def flood_fill(grid, row, col, color):
    old = grid[row][col]
    if old == color:
        return
    stack = [(row, col)]
    while stack:
        r, c = stack.pop()
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == old:
            grid[r][c] = color
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]`,
      javascript: `function floodFill(grid, row, col, color, old = grid[row][col]) {
    if (old === color || grid[row]?.[col] !== old) return;
    grid[row][col] = color;
    floodFill(grid, row + 1, col, color, old);
    floodFill(grid, row - 1, col, color, old);
    floodFill(grid, row, col + 1, color, old);
    floodFill(grid, row, col - 1, color, old);
}`,
      java: `static void floodFill(int[][] grid, int row, int col, int old, int color) {
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) return;
    if (old == color || grid[row][col] != old) return;
    grid[row][col] = color;
    floodFill(grid, row + 1, col, old, color);
    floodFill(grid, row - 1, col, old, color);
    floodFill(grid, row, col + 1, old, color);
    floodFill(grid, row, col - 1, old, color);
}`,
    },
  },
  {
    id: 'bellman-ford', title: 'Bellman-Ford shortest paths', topic: 'Graphs', difficulty: 'expert',
    explanation: 'Shortest paths when some edges have negative weights, where Dijkstra fails. A shortest path has at most V − 1 edges, so improving every edge V − 1 times is enough. If another round still improves something, there is a cycle that gets cheaper forever.',
    concepts: ['edge relaxation', 'negative weights', 'cycle detection'], time: 'O(V · E)', space: 'O(V)',
    refs: [wiki('Bellman–Ford_algorithm')],
    code: {
      python: `def bellman_ford(n, edges, source):
    dist = [float("inf")] * n
    dist[source] = 0
    for _ in range(n - 1):
        for u, v, weight in edges:
            dist[v] = min(dist[v], dist[u] + weight)
    for u, v, weight in edges:
        if dist[u] + weight < dist[v]:
            raise ValueError("negative cycle")
    return dist`,
      javascript: `function bellmanFord(n, edges, source) {
    const dist = new Array(n).fill(Infinity);
    dist[source] = 0;
    for (let round = 1; round < n; round++) {
        for (const [u, v, weight] of edges) {
            dist[v] = Math.min(dist[v], dist[u] + weight);
        }
    }
    if (edges.some(([u, v, weight]) => dist[u] + weight < dist[v])) {
        throw new Error("negative cycle");
    }
    return dist;
}`,
      java: `static long[] bellmanFord(int n, int[][] edges, int source) {
    long[] dist = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    dist[source] = 0;
    for (int round = 1; round <= n; round++) {
        boolean changed = false;
        for (int[] e : edges) {
            if (dist[e[0]] == Long.MAX_VALUE) continue;
            if (dist[e[0]] + e[2] < dist[e[1]]) {
                dist[e[1]] = dist[e[0]] + e[2];
                changed = true;
            }
        }
        if (!changed) return dist;
    }
    throw new IllegalArgumentException("negative cycle");
}`,
    },
  },
  {
    id: 'floyd-warshall', title: 'Floyd-Warshall', topic: 'Graphs', difficulty: 'advanced',
    explanation: 'The distance between every pair of nodes, in three nested loops. Allow one more node k as a stopover each time, and check whether going through it is shorter. The order matters: k has to be the outer loop.',
    concepts: ['distance matrix', 'triple loop', 'all pairs'], time: 'O(V³)', space: 'O(V²)',
    refs: [wiki('Floyd–Warshall_algorithm')],
    code: {
      python: `def floyd_warshall(dist):
    n = len(dist)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                through_k = dist[i][k] + dist[k][j]
                if through_k < dist[i][j]:
                    dist[i][j] = through_k`,
      javascript: `function floydWarshall(dist) {
    const n = dist.length;
    for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }
}`,
      java: `static void floydWarshall(double[][] dist) {
    int n = dist.length;
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }
}`,
      cpp: `void floydWarshall(std::vector<std::vector<double>>& dist) {
    size_t n = dist.size();
    for (size_t k = 0; k < n; k++)
        for (size_t i = 0; i < n; i++)
            for (size_t j = 0; j < n; j++)
                dist[i][j] = std::min(dist[i][j], dist[i][k] + dist[k][j]);
}`,
    },
  },
]

export const PATHS: LearningPath[] = [
  { id: 'foundations', title: 'Foundations', description: 'Loops, conditions and your first recursion.', steps: ['fizzbuzz', 'gcd', 'linear-search', 'factorial', 'bubble-sort', 'binary-search', 'is-prime', 'palindrome', 'sieve', 'hanoi'] },
  { id: 'sorting', title: 'Sorting, from naive to n log n', description: 'Four sorts, each fixing the previous one’s weakness.', steps: ['bubble-sort', 'insertion-sort', 'merge-sort', 'quick-sort'] },
  { id: 'structures', title: 'Data structures', description: 'Stacks, pointers and queues in practice.', steps: ['two-sum', 'balanced-brackets', 'queue-two-stacks', 'reverse-linked-list', 'list-cycle', 'bst', 'trie', 'bfs', 'union-find', 'lru-cache'] },
  { id: 'graphs-dp', title: 'Graphs & dynamic programming', description: 'From memoized recursion to shortest paths.', steps: ['fibonacci-memo', 'kadane', 'coin-change', 'flood-fill', 'bfs', 'dfs', 'topological-sort', 'dijkstra', 'floyd-warshall', 'bellman-ford', 'knapsack', 'lis', 'lcs', 'edit-distance', 'n-queens'] },
]

export const algoById = (id: string) => ALGORITHMS.find((a) => a.id === id)

export const KEYWORDS: Record<CodeLang, Set<string>> = Object.fromEntries(
  Object.entries({
    python: 'def return if elif else for while in not and or is None True False class import from as break continue pass lambda yield with try except raise',
    javascript: 'function return if else for while of in const let var new class this null undefined true false break continue typeof instanceof import export default throw try catch',
    java: 'static public private protected class int long boolean char void return if else for while new null true false break continue final double String throw',
    c: 'int long unsigned char void return if else for while struct const sizeof break continue NULL static double float',
    cpp: 'int long char void bool return if else for while struct const auto using std nullptr true false break continue static_cast size_t class template explicit throw',
    go: 'func return if else for range var const type struct map package import true false nil break continue int switch case default',
    rust: 'fn let mut return if else while for in loop match use struct impl pub Some None true false continue self Self',
    bash: 'if then else elif fi for while until do done case esac in function return local export readonly declare echo printf read set shift exit',
  }).map(([k, v]) => [k, new Set(v.split(' '))]),
) as Record<CodeLang, Set<string>>
