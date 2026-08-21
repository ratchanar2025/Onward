// backend/tests/concurrency-test.js

const ATTENDEES = require("./test-attendees");

const TOTAL_REQUESTS = 100;

const BASE_URL = "http://localhost:5000";

// Paste your concurrency test event ID here
const EVENT_ID = "6a8874d16f807b3fed1b82ee";

const registerOne = async (token, index) => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/registrations/event/${EVENT_ID}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    return {
      index,
      status: response.status,
      success: data.success,
      message: data.message || "",
    };
  } catch (error) {
    return {
      index,
      status: "NETWORK_ERROR",
      success: false,
      message: error.message,
    };
  }
};

const runTest = async () => {
  console.log("");
  console.log("========================================");
  console.log(" ONWARD//01 CONCURRENCY TEST");
  console.log("========================================");
  console.log(`Event ID: ${EVENT_ID}`);
  console.log(`Requests: ${TOTAL_REQUESTS}`);
  console.log("");

  if (
    EVENT_ID ===
    "PASTE_YOUR_TEST_EVENT_ID_HERE"
  ) {
    console.error(
      "ERROR: Add your test event ID first."
    );
    process.exit(1);
  }

  if (ATTENDEES.length < TOTAL_REQUESTS) {
    console.error(
      `ERROR: Expected ${TOTAL_REQUESTS} attendees.`
    );

    console.error(
      `Found ${ATTENDEES.length}.`
    );

    process.exit(1);
  }

  console.log(
    "Sending 100 simultaneous registration requests..."
  );

  const start = Date.now();

  const results = await Promise.all(
    ATTENDEES
      .slice(0, TOTAL_REQUESTS)
      .map((token, index) =>
        registerOne(token, index + 1)
      )
  );

  const duration = Date.now() - start;

  const successful = results.filter(
    (result) =>
      result.status === 201 &&
      result.success === true
  );

  const rejected = results.filter(
    (result) =>
      result.status === 409
  );

  const errors = results.filter(
    (result) =>
      result.status !== 201 &&
      result.status !== 409
  );

  console.log("");
  console.log("========================================");
  console.log(" RESULTS");
  console.log("========================================");

  console.log(
    `Total requests : ${results.length}`
  );

  console.log(
    `Successful     : ${successful.length}`
  );

  console.log(
    `Rejected       : ${rejected.length}`
  );

  console.log(
    `Other errors   : ${errors.length}`
  );

  console.log(
    `Time           : ${duration} ms`
  );

  console.log("");

  if (
    successful.length === 5 &&
    rejected.length === 95 &&
    errors.length === 0
  ) {
    console.log(
      "✅ PASS — Capacity was enforced correctly."
    );

    console.log(
      "✅ Exactly 5 registrations succeeded."
    );

    console.log(
      "✅ Remaining 95 requests were rejected."
    );
  } else {
    console.log(
      "❌ FAIL — Unexpected concurrency result."
    );
  }

  console.log("");
  console.log("========================================");
};

runTest();