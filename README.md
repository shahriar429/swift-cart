### 1. Difference Between null and undefined

Ans: `undefined` means a variable has been declared but has not been assigned a value yet. `null` is an intentional assignment that represents “no value” or “empty value.” `undefined` is set automatically by JavaScript, while `null` is explicitly assigned by the developer. In short, `undefined` means not assigned, whereas `null` means intentionally empty.

### 2. Use of map() and Difference from forEach()

Ans: The map() function is used to transform each element of an array and returns a new array with the modified values. It does not modify the original array. forEach() executes a function for each element but does not return a new array. Therefore, map() is used for transformation, while forEach() is mainly used for iteration and side effects.

### 3. Difference Between == and ===

Ans: The == operator compares values after performing type conversion if necessary. The === operator compares both value and data type without type conversion. === is stricter and more predictable than ==. For accurate and reliable comparisons, === is generally recommended.

### 4. Significance of async/await in Fetching API Data

Ans: async/await simplifies working with asynchronous operations such as API requests. It allows asynchronous code to be written in a cleaner and more readable way, similar to synchronous code. It reduces the complexity of promise chaining and improves error handling. This makes API-related code easier to understand and maintain.

### 5. Concept of Scope in JavaScript (Global, Function, Block)

Ans: Scope defines the accessibility of variables in a program. Global scope variables can be accessed from anywhere in the file. Function scope variables are only accessible within the function where they are declared. Block scope variables, declared using let or const, are limited to the block of code enclosed within curly braces where they are defined.
