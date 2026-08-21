// backend/tests/create-test-attendees.js

const fs = require("fs");

const TOTAL_ATTENDEES = 100;
const BASE_URL = "http://localhost:5000";
const PASSWORD = "Test@12345";

const MAX_RETRIES = 5;
const BATCH_SIZE = 10;


// =============================================
// LOGIN
// =============================================

const loginAttendee = async (email) => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password: PASSWORD,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        email,
        token: null,
        success: false,
        message:
          data.message ||
          `Login failed: HTTP ${response.status}`,
      };
    }

    const token =
      data.token ||
      data.data?.token ||
      data.accessToken ||
      data.data?.accessToken;

    if (!token) {
      return {
        email,
        token: null,
        success: false,
        message: "No JWT token returned",
      };
    }

    return {
      email,
      token,
      success: true,
    };

  } catch (error) {
    return {
      email,
      token: null,
      success: false,
      message: error.message,
    };
  }
};


// =============================================
// REGISTER
// =============================================

const registerAttendee = async (email, index) => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `Concurrency Attendee ${index}`,
          email,
          password: PASSWORD,
          role: "attendee",
        }),
      }
    );

    const data = await response.json();

    // User already exists → login
    if (response.status === 409) {
      return await loginAttendee(email);
    }

    if (!response.ok) {
      return {
        email,
        token: null,
        success: false,
        message:
          data.message ||
          `HTTP ${response.status}`,
      };
    }

    // If registration itself returns JWT
    const token =
      data.token ||
      data.data?.token ||
      data.accessToken ||
      data.data?.accessToken;

    if (token) {
      return {
        email,
        token,
        success: true,
      };
    }

    // Registration succeeded but no token
    // Login immediately
    return await loginAttendee(email);

  } catch (error) {
    return {
      email,
      token: null,
      success: false,
      message: error.message,
    };
  }
};


// =============================================
// RETRY
// =============================================

const createWithRetry = async (index) => {
  const email = `concurrency${index}@onward.test`;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {

    const result = await registerAttendee(
      email,
      index
    );

    if (result.success && result.token) {
      return result;
    }

    console.log(
      `Retry ${attempt}/${MAX_RETRIES}: ${email}`
    );

    await new Promise((resolve) =>
      setTimeout(resolve, 300)
    );
  }

  return {
    email,
    token: null,
    success: false,
    message: "Failed after retries",
  };
};


// =============================================
// MAIN
// =============================================

const run = async () => {

  console.log("========================================");
  console.log(" ONWARD//01 TEST ATTENDEE GENERATOR");
  console.log("========================================");

  console.log(
    `Creating/logging in ${TOTAL_ATTENDEES} attendees...`
  );

  const results = [];

  // IMPORTANT:
  // Create attendees in small batches.
  // The actual concurrency test later will
  // send 100 requests simultaneously.

  for (
    let start = 1;
    start <= TOTAL_ATTENDEES;
    start += BATCH_SIZE
  ) {

    const end = Math.min(
      start + BATCH_SIZE - 1,
      TOTAL_ATTENDEES
    );

    console.log(
      `Processing attendees ${start}-${end}...`
    );

    const batch = [];

    for (
      let index = start;
      index <= end;
      index++
    ) {
      batch.push(
        createWithRetry(index)
      );
    }

    const batchResults =
      await Promise.all(batch);

    results.push(...batchResults);
  }


  // ===========================================
  // RESULTS
  // ===========================================

  const successful = results.filter(
    (result) =>
      result.success &&
      result.token
  );

  const failed = results.filter(
    (result) =>
      !result.success ||
      !result.token
  );

  console.log("");
  console.log("========================================");
  console.log(" GENERATION RESULTS");
  console.log("========================================");

  console.log(
    `Successful: ${successful.length}`
  );

  console.log(
    `Failed: ${failed.length}`
  );


  if (failed.length > 0) {

    console.log("");
    console.log("Failed accounts:");

    failed.forEach((result) => {
      console.log(
        `${result.email}: ${result.message}`
      );
    });
  }


  // ===========================================
  // STOP IF NOT 100
  // ===========================================

  if (
    successful.length !== TOTAL_ATTENDEES
  ) {

    console.log("");

    console.log(
      "❌ Could not create all 100 test attendees."
    );

    process.exit(1);
  }


  // ===========================================
  // SAVE TOKENS
  // ===========================================

  const tokens = successful.map(
    (result) => result.token
  );

  const output = `
// AUTO-GENERATED FOR ONWARD//01
// DO NOT COMMIT THIS FILE TO GITHUB.

const ATTENDEES = ${JSON.stringify(
    tokens,
    null,
    2
  )};

module.exports = ATTENDEES;
`;

  fs.writeFileSync(
    "./tests/test-attendees.js",
    output
  );


  console.log("");

  console.log(
    "Created: tests/test-attendees.js"
  );

  console.log(
    "100 attendee JWTs are ready."
  );

  console.log("");

  console.log("========================================");
  console.log(" ✅ READY FOR CONCURRENCY TEST");
  console.log("========================================");
};

run();