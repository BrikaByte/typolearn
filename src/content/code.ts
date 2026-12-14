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
]

export const PATHS: LearningPath[] = [
  { id: 'foundations', title: 'Foundations', description: 'Loops, conditions and your first recursion.', steps: ['gcd', 'linear-search', 'factorial', 'bubble-sort', 'binary-search'] },
  { id: 'sorting', title: 'Sorting, from naive to n log n', description: 'Four sorts, each fixing the previous one’s weakness.', steps: ['bubble-sort', 'insertion-sort', 'merge-sort', 'quick-sort'] },
  { id: 'structures', title: 'Data structures', description: 'Stacks, pointers and queues in practice.', steps: ['balanced-brackets', 'reverse-linked-list', 'bfs'] },
  { id: 'graphs-dp', title: 'Graphs & dynamic programming', description: 'From memoized recursion to shortest paths.', steps: ['fibonacci-memo', 'bfs', 'dijkstra', 'knapsack'] },
]

export const algoById = (id: string) => ALGORITHMS.find((a) => a.id === id)

export const KEYWORDS: Record<CodeLang, Set<string>> = Object.fromEntries(
  Object.entries({
    python: 'def return if elif else for while in not and or is None True False class import from as break continue pass lambda yield with try except raise',
    javascript: 'function return if else for while of in const let var new class this null undefined true false break continue typeof instanceof import export default throw try catch',
    java: 'static public private protected class int long boolean char void return if else for while new null true false break continue final double String',
    c: 'int long unsigned char void return if else for while struct const sizeof break continue NULL static double float',
    cpp: 'int long char void bool return if else for while struct const auto using std nullptr true false break continue static_cast size_t class template',
    go: 'func return if else for range var const type struct map package import true false nil break continue int',
    rust: 'fn let mut return if else while for in loop match use struct impl pub Some None true false',
    bash: 'if then else elif fi for while until do done case esac in function return local export readonly declare echo printf read set shift exit',
  }).map(([k, v]) => [k, new Set(v.split(' '))]),
) as Record<CodeLang, Set<string>>
