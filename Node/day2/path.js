import path from "node:path";

const fullPath = path.join("documents", "reports", "students.csv");

console.log("Full Path:", fullPath);
console.log("Parent Folder:", path.dirname(fullPath));
console.log("File Name:", path.basename(fullPath));
console.log("Extension:", path.extname(fullPath));