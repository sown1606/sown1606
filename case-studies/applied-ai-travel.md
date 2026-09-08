# Making conversational travel features useful in a mobile product

**Focus:** Applied AI integration, mobile interfaces and backend reliability.

## The problem

A fluent AI answer can still miss what a user needs. A follow up may inherit the wrong travel intent, a hotel result may lose the selected rate, or a flight card may omit return details. Fixing these problems requires looking beyond the model response to the application state, provider contracts and interface.

## My contribution

I worked across mobile and backend components to preserve explicit destinations, dates, budgets and provider selections. This included Gemini and Vertex AI integration, persistent user memory, travel intent and preference policies, and structured result presentation.

On Android, I connected voice conversations with the structured travel flow and worked on readable, actionable result cards. I also contributed specific Swift and UIKit stabilization changes alongside the iOS team. The broader system was a collaborative effort with other engineers and product contributors.

## Engineering decisions

| Decision | Why it matters |
| :--- | :--- |
| Prioritize an explicit new request over stale conversation intent | A new itinerary request should retain its own constraints |
| Preserve typed provider selections | Rate IDs, currency and price units must remain meaningful across the next action |
| Distinguish displayed quotes from completed bookings | An interface should communicate the state that has actually been reached |
| Test client and backend behavior together | Correct JSON alone does not establish a usable mobile flow |

## What this experience demonstrates

Applied AI product engineering, API contract work, mobile state management and technical coordination. I use scenario based regression checks and observable product behavior to assess changes, without presenting them as a measured improvement in overall model accuracy.

This case study intentionally omits client source, internal endpoints, credentials and private operational data.

[Back to profile](../README.md)
