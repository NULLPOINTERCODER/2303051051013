/**
 * Seed Script
 * Populates the in-memory database with realistic sample notifications.
 * Runs automatically on server start.
 */
import "dotenv/config";
import db from "./src/db.js";
import { Log } from "./src/logger.js";

const sampleNotifications = [
  {
    studentId: "42",
    title: "Placement Drive — TCS",
    message: "TCS is conducting a campus placement drive on July 5th. Eligible branches: CSE, IT, ECE. Report to Auditorium A by 9:00 AM.",
    type: "Placement",
  },
  {
    studentId: "42",
    title: "Result Declared — Semester 4",
    message: "Semester 4 results have been declared. You can view your scorecard on the student portal. Contact the exam cell for any discrepancies.",
    type: "Result",
  },
  {
    studentId: "42",
    title: "Tech Fest 2025 — Registration Open",
    message: "Annual tech fest registrations are now open. Events include Hackathon, Robo-War, and Code Sprint. Last date to register: June 30th.",
    type: "Event",
  },
  {
    studentId: "42",
    title: "Placement Drive — Infosys",
    message: "Infosys Power Programmer drive scheduled for July 10th. Minimum CGPA: 7.5. Registration closes July 8th. Apply on the placement portal.",
    type: "Placement",
  },
  {
    studentId: "42",
    title: "Workshop — React & Node.js",
    message: "A 2-day full stack development workshop will be held on July 12-13. Limited seats available. Register via the student portal.",
    type: "Event",
  },
  {
    studentId: "42",
    title: "Result Declared — Internal Assessment 3",
    message: "Internal Assessment 3 marks have been uploaded. Check your grades on the academic portal and report any issues by July 2nd.",
    type: "Result",
  },
  {
    studentId: "42",
    title: "Placement Drive — Wipro",
    message: "Wipro Elite National Talent Hunt on July 15th. Open to all 2025 batch students. Package: 3.5 LPA. Register before July 12th.",
    type: "Placement",
  },
  {
    studentId: "42",
    title: "Cultural Fest — Rhythm 2025",
    message: "Annual cultural fest Rhythm 2025 is happening from July 20-22. Register for events: Dance, Music, Drama, and Art. Exciting prizes await!",
    type: "Event",
  },
  {
    studentId: "42",
    title: "Placement Drive — Cognizant",
    message: "Cognizant GenC Next drive on July 18th. CGPA 6.0+ required. All branches eligible. Written test followed by HR round.",
    type: "Placement",
  },
  {
    studentId: "42",
    title: "Backlog Exam Schedule",
    message: "Backlog examinations for Semester 3 will be conducted from July 25-30. Hall tickets available on the portal from July 20th.",
    type: "Result",
  },
  {
    studentId: "43",
    title: "Placement Drive — Accenture",
    message: "Accenture is visiting campus on July 8th for the ASE role. Package: 4.5 LPA. Apply via placement portal by July 5th.",
    type: "Placement",
  },
  {
    studentId: "43",
    title: "Sports Meet 2025",
    message: "Annual inter-college sports meet on July 14th. Events: Cricket, Football, Badminton, Athletics. Team registrations open now.",
    type: "Event",
  },
  {
    studentId: "43",
    title: "Mid-Semester Result Released",
    message: "Mid-semester examination results for all departments have been published. Login to the academic portal to check your performance.",
    type: "Result",
  },
  {
    studentId: "1",
    title: "Placement Drive — Amazon",
    message: "Amazon SDE internship drive for 2025 batch. Online assessment on July 5th followed by technical interviews. Register immediately!",
    type: "Placement",
  },
  {
    studentId: "1",
    title: "Hackathon — 36 Hours",
    message: "Internal 36-hour hackathon starting July 7th midnight. Theme: HealthTech. Teams of 3-4. Prize pool: ₹1,00,000. Register now!",
    type: "Event",
  },
];

export async function seedNotifications() {
  await Log("info", "seed", "Seeding sample notifications into in-memory database");
  for (const data of sampleNotifications) {
    await db.create(data);
  }
  await Log("info", "seed", `Seeded ${sampleNotifications.length} sample notifications`);
  console.log(`✅ Seeded ${sampleNotifications.length} sample notifications`);
}
