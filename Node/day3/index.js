
import fs from 'fs';
import path from 'path';
import os from 'os';


const pathDetails = () => {
    const filePath = path.join('documents', 'reports', 'students.csv');

    console.log('Full Path:', filePath);
    console.log('Parent Folder:', path.dirname(filePath));
    console.log('File Name:', path.basename(filePath));
    console.log('Extension:', path.extname(filePath));
};



const fsDetails = () => {
    fs.writeFileSync('student.txt', 'Name: Arun');

    const data = fs.readFileSync('student.txt', 'utf-8');
    console.log('Read File:', data);

    fs.appendFileSync('student.txt', '\nAge: 21');

    console.log('Updated File:', fs.readFileSync('student.txt', 'utf-8'));

    fs.unlinkSync('student.txt');
    console.log('File Deleted Successfully');
};


const osDetails = () => {
    console.log('Platform:', os.platform());
    console.log('Architecture:', os.arch());
    console.log('Home Directory:', os.homedir());
    console.log('Total Memory:', os.totalmem());
    console.log('Free Memory:', os.freemem());
};


pathDetails();
fsDetails();
osDetails();
