(1) What is the difference between var, let, and const?


Answer:

var – old, works across the whole function.
let – block-scoped, can be changed.
const – block-scoped, can’t be changed once set.




(2) What is the difference between map(), forEach(), and filter()?


Answer:
The key difference lies in their purpose and return value: forEach() is used for executing a function on each element for its side effects (like logging) and returns undefined. map() creates a brand new array by applying a transformation function to every element of the original array. filter() also creates a new array, but it does so by including only the elements that pass a provided condition test, effectively selecting a subset of the data. Unlike forEach, both map and filter are chainable because they return new arrays.



(3) What are arrow functions in ES6?

Answer:
Arrow functions in ES6 are a shorter way to write functions using the => syntax instead of the function keyword. They make code more concise, support implicit return when written in one line, and do not have their own this (they inherit it from the surrounding scope).



(4) How does destructuring assignment work in ES6?

Answer:
Destructuring assignment in ES6 is a syntax that allows you to unpack values from arrays or properties from objects into separate variables easily. For arrays, the position matters (e.g., const [a, b] = [1, 2]; assigns a = 1, b = 2), while for objects, the variable names must match the property names (e.g., const {name, age} = person;). This makes code cleaner and reduces the need to access values one by one.





(5) Explain template literals in ES6. How are they different from string concatenation?

Answer:
Template literals in ES6 are a new way to create strings using backticks (`) instead of quotes. They support multi-line strings and allow string interpolation using ${expression} inside the string. For example:

const name = "Ranbir";

const msg = `Hello, ${name}! Welcome to ES6.`;


Unlike normal string concatenation ("Hello " + name + "!"), template literals are cleaner, easier to read, and support embedding variables and expressions directly without using +.
