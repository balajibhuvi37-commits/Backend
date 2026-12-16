import http from "node:http";
import { greet } from "./greet.js"; 

console.log(("arun"));
import { add } from "./addition.js";
console.log(add(10,5));


const server = http.createServer((req, res) => {
    res.write = ("welcome to node js");
    res.end();
});

server.listen(3000, () => {
    console.log("server is running on port 3000");
});