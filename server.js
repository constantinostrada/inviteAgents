const express = require('express');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const isCsvMimeType = [
            'text/csv',
            'application/csv',
            'application/vnd.ms-excel',
            'text/plain'
        ].includes(file.mimetype);
        const hasCsvExtension = file.originalname.toLowerCase().endsWith('.csv');

        if (isCsvMimeType || hasCsvExtension) {
            cb(null, true);
            return;
        }

        cb(new Error('Only .csv files are allowed'));
    }
});

const companies = [];
let nextCompanyId = 1;

function normalizeValue(value) {
    return String(value || '').trim();
}

function normalizeCompanyName(value) {
    return normalizeValue(value).toLowerCase();
}

function parseCsvLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
        const char = line[i];
        const nextChar = line[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                current += '"';
                i += 1;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            values.push(current);
            current = '';
        } else {
            current += char;
        }
    }

    values.push(current);
    return values.map((value) => normalizeValue(value));
}

function parseCsv(content) {
    const lines = content
        .replace(/^\uFEFF/, '')
        .split(/\r?\n/)
        .filter((line) => line.trim() !== '');

    if (lines.length === 0) {
        throw new Error('CSV file is empty');
    }

    const headers = parseCsvLine(lines[0]).map((header) => header.toLowerCase());
    const requiredHeaders = ['nombre', 'industria', 'sitio_web'];
    const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header));

    if (missingHeaders.length > 0) {
        throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    const rows = [];

    for (let i = 1; i < lines.length; i += 1) {
        const values = parseCsvLine(lines[i]);
        const row = {};

        headers.forEach((header, index) => {
            row[header] = normalizeValue(values[index]);
        });

        rows.push({
            nombre: row.nombre,
            industria: row.industria,
            sitio_web: row.sitio_web
        });
    }

    return rows;
}

app.use(express.json());

app.post('/api/admin/companies/bulk-import', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: 'CSV file is required in the file field'
            });
        }

        const csvContent = req.file.buffer.toString('utf-8');
        const parsedCompanies = parseCsv(csvContent);

        const existingNames = new Set(companies.map((company) => normalizeCompanyName(company.nombre)));
        const seenInFile = new Set();
        const createdCompanies = [];
        let skippedDuplicates = 0;
        let skippedInvalid = 0;

        parsedCompanies.forEach((company) => {
            const normalizedName = normalizeCompanyName(company.nombre);

            if (!normalizedName) {
                skippedInvalid += 1;
                return;
            }

            if (existingNames.has(normalizedName) || seenInFile.has(normalizedName)) {
                skippedDuplicates += 1;
                return;
            }

            const newCompany = {
                id: nextCompanyId,
                nombre: normalizeValue(company.nombre),
                industria: normalizeValue(company.industria),
                sitio_web: normalizeValue(company.sitio_web)
            };

            nextCompanyId += 1;
            companies.push(newCompany);
            createdCompanies.push(newCompany);
            seenInFile.add(normalizedName);
            existingNames.add(normalizedName);
        });

        return res.status(201).json({
            imported: createdCompanies.length,
            skipped_duplicates: skippedDuplicates,
            skipped_invalid: skippedInvalid,
            total_processed: parsedCompanies.length,
            companies: createdCompanies
        });
    } catch (error) {
        return res.status(400).json({
            error: error.message || 'Failed to import companies from CSV'
        });
    }
});

app.get('/api/admin/companies', (req, res) => {
    res.json({ companies });
});

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({ error: error.message });
    }

    if (error) {
        return res.status(400).json({ error: error.message || 'Unexpected error' });
    }

    return next();
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
