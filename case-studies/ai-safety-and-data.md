# AI safety and large inventory data processing

My applied AI work includes the application controls around a model: what input it receives, what output the application accepts, and which actions require a person's confirmation. I have also worked on Python processing workflows for large image inventories in object storage.

## Practical AI constraints

For travel booking workflows, I worked on user confirmation before purchase, passenger validation, offer expiry checks and request limits. Booking ownership and permissions remain application concerns; a model response does not grant authority to complete a transaction.

For AI assisted product workflows, my work includes structured output schemas and checks that references belong to the supplied evidence. Generated proposals remain provisional. Regression checks cover fabricated evidence, incomplete provider output and attempts to insert an approval state into generated data.

External context is treated as untrusted input. Provider refusals, rate limits and invalid responses are surfaced as errors rather than accepted as usable results. These controls support application safety and reliability; they are not a claim that every adversarial input is prevented.

## Data processing

I developed image conversion and inventory analysis workflows with Python, pandas, Pillow, boto3 and Amazon S3. The work includes paginated object listing, compressed CSV inventories, concurrent workers, processed file tracking and reconciliation between source images and WebP outputs.

The inventory workflow uses set membership for matching object keys and collects results from worker tasks. It is a practical batch processing implementation. Production throughput, memory limits and conversion coverage need measurement against a specific run before quoting performance results.

## Working context

These examples come from collaborative professional projects. This writeup describes my work at a high level; client source, object keys, credentials and internal datasets remain private.
