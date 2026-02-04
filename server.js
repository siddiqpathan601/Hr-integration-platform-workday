const express = require('express');
const bodyParser = require('body-parser');
const logger = require('./utils/logger');
const hiringResult = require('./mock-systems/hiring-system');
const payrollRouter = require('./mock-systems/payroll-system');
const { sendToPayroll } = require('./outbound/workdayToPayroll');
const { runInboundIntegration } = require('./inbound/hiringToWorkday');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.text({ type: 'text/xml' })); // For SOAP/XML payloads
app.use(bodyParser.urlencoded({ extended: true }));

// 1. Mount Mock Systems
app.use('/api/hiring', hiringResult);
app.use('/api/payroll', payrollRouter);

// 2. Mock Workday Central Hub Routes
const workdayEmployees = []; // Simulated DB

app.post('/api/workday/employees', async (req, res) => {
    const employeeData = req.body;
    logger.info(`Workday Hub: Received employee ${employeeData.employeeId} from Inbound Flow`);

    // Simulate Save to Workday
    workdayEmployees.push(employeeData);

    // Trigger Outbound Flow (Business Event: Employee Created/Updated)
    // In real world, this might be async or scheduled. Here we trigger immediately.
    const outboundSuccess = await sendToPayroll(employeeData);

    if (outboundSuccess) {
        logger.info(`Workday Hub: Outbound integration complete for ${employeeData.employeeId}`);
        res.status(201).json({ message: 'Employee processed and sent to Payroll', status: 'Success' });
    } else {
        logger.warn(`Workday Hub: Outbound integration failed for ${employeeData.employeeId}`);
        res.status(200).json({ message: 'Employee saved to Workday, but Payroll sync failed', status: 'Partial Success' });
    }
});

app.get('/api/workday/employees', (req, res) => {
    res.json(workdayEmployees);
});

// 3. Trigger Jobs Endpoint (For Demo/Simulation)
app.post('/api/jobs/inbound', async (req, res) => {
    logger.info('Manual Trigger: Inbound Integration Job');

    // Run the job (async in backgound usually, but awaiting here for demo response)
    await runInboundIntegration();

    res.json({ message: 'Inbound Integration Job Completed. Check logs for details.' });
});

// Start Server
app.listen(PORT, () => {
    logger.info(`Server running on http://localhost:${PORT}`);
    console.log(`\n--- HR Integration Platform Running ---`);
    console.log(`1. Mock Hiring System: http://localhost:${PORT}/api/hiring/new-hires`);
    console.log(`2. Mock Workday Hub:   http://localhost:${PORT}/api/workday/employees`);
    console.log(`3. Mock Payroll API:   http://localhost:${PORT}/api/payroll/process-payroll`);
    console.log(`\n👉 To Run Integration: POST http://localhost:${PORT}/api/jobs/inbound`);
});
