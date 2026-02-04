const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');

// Simulated Database of New Hires
const newHires = [
    {
        employeeId: 'EMP001',
        name: 'John Doe',
        role: 'Software Engineer',
        salary: 85000,
        doj: '2023-11-01',
        status: 'Ready'
    },
    {
        employeeId: 'EMP002',
        name: 'Jane Smith',
        role: 'Product Manager',
        salary: 95000,
        doj: '2023-11-15',
        status: 'Ready'
    },
    {
        employeeId: 'EMP003',
        name: 'Alice Johnson',
        role: 'UX Designer',
        salary: 78000,
        doj: '2023-10-20',
        status: 'Ready'
    }
];

// Endpoint to get new hires (Polled by Inbound Integration)
router.get('/new-hires', (req, res) => {
    logger.info('Hiring System: Received request for new hires');

    // Simulate randomly returning some hires or empty list logic if needed
    // For now, return all "Ready" hires
    const readyHires = newHires.filter(h => h.status === 'Ready');

    res.json(readyHires);
});

// Endpoint to mark candidate as integrated
router.post('/mark-integrated/:id', (req, res) => {
    const { id } = req.params;
    const hire = newHires.find(h => h.employeeId === id);
    if (hire) {
        hire.status = 'Integrated';
        logger.info(`Hiring System: Candidate ${id} marked as Integrated`);
        res.json({ message: 'Success', employeeId: id });
    } else {
        logger.warn(`Hiring System: Candidate ${id} not found`);
        res.status(404).json({ message: 'Candidate not found' });
    }
});

module.exports = router;
