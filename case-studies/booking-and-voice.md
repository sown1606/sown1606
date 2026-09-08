# Booking and voice workflows

Booking products need to keep customer requests, staff availability and operational actions consistent across interfaces. My work on Fast AI Booking combines application development with AWS voice integrations.

## My contribution

I worked on booking and administration workflows using React, TypeScript, Node.js, Prisma and PostgreSQL. The application includes salon and staff roles, payment integration and service configuration.

Voice components use Amazon Connect, Lex and Lambda to connect phone interactions with booking data. The implementation separates supported booking actions from situations that require staff assistance. Cancellation and rescheduling requests can require a staff handoff.

## Engineering focus

- Keep booking context consistent between the web interface, backend and voice flow.
- Validate requested services and appointment information before changing a booking.
- Diagnose failures across application state, cloud functions and external providers.
- Document configuration and behavior so the next engineer can reproduce an issue.

The public application repository is [FastAIBookingWeb](https://github.com/sown1606/FastAIBookingWeb). This case study describes implementation work and does not claim a measured conversion rate or call success rate.
