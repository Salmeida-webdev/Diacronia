-- Version 1: semantic views. Historical plan prices remain in contracts and facts.
CREATE VIEW IF NOT EXISTS metric_monthly AS
SELECT company_id, month, SUM(CASE WHEN status='active' THEN mrr_cents ELSE 0 END) AS mrr_cents,
 SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) AS active_count,
 SUM(paid_cents) AS paid_cents, SUM(due_cents) AS due_cents
FROM facts GROUP BY company_id, month;
CREATE VIEW IF NOT EXISTS quality_monthly AS
SELECT company_id,month,COUNT(*) AS rows_count,
 SUM(CASE WHEN mrr_cents<0 OR health<0 OR health>100 OR paid_cents>due_cents THEN 1 ELSE 0 END) AS invalid_count
FROM facts GROUP BY company_id,month;
