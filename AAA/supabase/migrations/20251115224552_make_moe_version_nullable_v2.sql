-- Make moe_version nullable in audits table
ALTER TABLE audits ALTER COLUMN moe_version DROP NOT NULL;
