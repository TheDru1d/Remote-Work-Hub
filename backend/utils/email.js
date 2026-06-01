const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

const sendMeetingInvitation = async (userEmail, meetingTitle, startTime) => {
  const html = `
    <h2>Meeting Invitation</h2>
    <p>You are invited to: <strong>${meetingTitle}</strong></p>
    <p>Start Time: ${new Date(startTime).toLocaleString()}</p>
    <p><a href="${process.env.REACT_APP_URL}/meetings">Join Meeting</a></p>
  `;
  return sendEmail(userEmail, `Meeting Invitation: ${meetingTitle}`, html);
};

const sendNotification = async (userEmail, message) => {
  const html = `<p>${message}</p>`;
  return sendEmail(userEmail, 'Remote Work Hub Notification', html);
};

module.exports = { sendEmail, sendMeetingInvitation, sendNotification };
