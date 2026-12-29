CREATE TABLE IF NOT EXISTS demo_tenants (company_id TEXT PRIMARY KEY REFERENCES companies(id));
INSERT OR IGNORE INTO demo_tenants (company_id)
SELECT id FROM companies WHERE id IN ('soft','fit','edu');
