// Script to hash all plain-text employee passwords in the database
const mongoose = require("./config/db");
const Employee = require("./models/Employee");
const bcrypt = require("bcryptjs");

async function hashPasswords() {
  try {
    const employees = await Employee.find({});
    for (const emp of employees) {
      // Only hash if not already hashed
      if (!emp.password.startsWith("$2a$")) {
        const hashed = await bcrypt.hash(emp.password, 10);
        emp.password = hashed;
        await emp.save();
        console.log(`Password hashed for employee: ${emp.empId}`);
      } else {
        console.log(`Already hashed: ${emp.empId}`);
      }
    }
    console.log("Password hashing complete.");
    process.exit(0);
  } catch (err) {
    console.error("Error hashing passwords:", err);
    process.exit(1);
  }
}

hashPasswords();
