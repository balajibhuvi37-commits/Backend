
import path from "path";
import fs from "fs";
import os from "os";



const fullPath = path.join("documents", "reports", "students.csv");

console.log("PATH MODULE");

console.log("Full Path:", fullPath);
console.log("Parent Folder:", path.dirname(fullPath));
console.log("File Name:", path.basename(fullPath));
console.log("Extension:", path.extname(fullPath));




console.log("\FS MODULE ");


fs.writeFileSync("student.txt", "Name: Arun");


console.log("Original Content:");
console.log(fs.readFileSync("student.txt", "utf-8"));

fs.appendFileSync("student.txt", "\nCourse: MERN");


console.log("Updated Content:");
console.log(fs.readFileSync("student.txt", "utf-8"));

fs.unlinkSync("student.txt");

console.log("File Deleted Successfully");




console.log("\OS MODULE");

console.log("Platform:", os.platform());
console.log("Machine:", os.machine());
console.log("Home Directory:", os.homedir());

const totalRAM = os.totalmem() / (1024 ** 3);
const freeRAM = os.freemem() / (1024 ** 3);

console.log("Total RAM:", totalRAM.toFixed(2), "GiB");
console.log("Free RAM:", freeRAM.toFixed(2), "GiB");
