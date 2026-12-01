// CODING PROBLEMS
// Each test calls the function with "args" and expects "expected" back
const PROBLEMS = [
  {
    title: "Reverse a string",
    description: "Return the text written backwards.",
    functionName: "reverseString",
    params: "text",
    tests: [
      { args: ["hello"], expected: "olleh" },
      { args: ["SkillForge"], expected: "egroFllikS" },
      { args: ["a b c"], expected: "c b a" },
      { args: [""], expected: "" }
    ]
  },
  {
    title: "Palindrome check",
    description: "Return true if the text reads the same both ways, ignoring case, spaces and punctuation.",
    functionName: "isPalindrome",
    params: "text",
    tests: [
      { args: ["level"], expected: true },
      { args: ["hello"], expected: false },
      { args: ["Never odd or even"], expected: true },
      { args: ["A man, a plan, a canal: Panama"], expected: true }
    ]
  },
  {
    title: "Largest number",
    description: "Return the largest number in a non-empty array.",
    functionName: "findMax",
    params: "numbers",
    tests: [
      { args: [[1, 5, 3]], expected: 5 },
      { args: [[-8, -2, -5]], expected: -2 },
      { args: [[7]], expected: 7 },
      { args: [[100, 20, 100]], expected: 100 }
    ]
  },
  {
    title: "Count vowels",
    description: "Return how many vowels (a, e, i, o, u) the text has, in either case.",
    functionName: "countVowels",
    params: "text",
    tests: [
      { args: ["hello"], expected: 2 },
      { args: ["AEIOU"], expected: 5 },
      { args: ["rhythm"], expected: 0 },
      { args: [""], expected: 0 }
    ]
  },
  {
    title: "FizzBuzz",
    description: "Return an array for 1 to n. Use \"Fizz\" for multiples of 3, \"Buzz\" for multiples of 5, \"FizzBuzz\" for both, and the number otherwise.",
    functionName: "fizzBuzz",
    params: "n",
    tests: [
      { args: [1], expected: [1] },
      { args: [5], expected: [1, 2, "Fizz", 4, "Buzz"] },
      { args: [15], expected: [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"] }
    ]
  }
];
