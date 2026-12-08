const appointmentEvents = require('../events/appointmentEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload;
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Sending SMS for #${appointmentNo} (${doctorName}, ${new Date(date).toISOString().slice(0, 10)} ${timeSlot})`
    );
    await delay(2000);
    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | SMS reminder sent for #${appointmentNo}`
    );
  } catch (err) {
    console.error('[REMINDER] error |', err.message);
  }
});

appointmentEvents.on('error', (err) => {
  console.error('[REMINDER] EventEmitter error |', err.message);
});
