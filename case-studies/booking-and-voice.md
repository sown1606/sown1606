# Booking and voice workflows

Fast AI Booking brings salon appointments, staff availability and incoming calls into a shared workflow. I worked across the booking application, salon administration and voice integration.

## My contribution

I worked on booking and administration workflows using React, TypeScript, Node.js, Prisma and PostgreSQL. The application includes salon and staff roles, payment integration and service configuration.

Voice components use Amazon Connect, Lex and Lambda to connect phone interactions with booking data. The implementation separates supported booking actions from situations that require staff assistance. Cancellation and rescheduling requests can require a staff handoff.

For a CallRail demo, I implemented a webhook receiver and per-salon routing configuration, including the API and database migration. I added call logs for owners and administrators and built a simulator for booking and staff handoff scenarios.

## Engineering focus

- Keep booking context consistent between the web interface, backend and voice flow.
- Validate requested services and appointment information before changing a booking.
- Diagnose failures across application state, cloud functions and external providers.
- Document configuration and behavior so the next engineer can reproduce an issue.

[FastAIBookingWeb](https://github.com/sown1606/FastAIBookingWeb) contains the public web application. The CallRail work described here was prepared for a salon demo.
