const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');
const { xmlToJson } = require('../utils/dataMapper');

// Simulating a SOAP Endpoint
router.post('/process-payroll', async (req, res) => {
    logger.info('Payroll System: Received payroll data');

    // Assume the body is XML string since we'll use text/xml or similar in client
    // But body-parser validation might be needed in server.js to handle xml types

    try {
        const rawXml = req.body; // Expecting raw XML string or parsed if middleware handles it
        // We'll assume req.body is the string here for simulation if text/xml is used

        // If request comes as JSON (from body-parser xml middleware), it might be object
        // For robustness, let's handle if it's an object (pre-parsed) or string

        let payrollData = rawXml;
        if (typeof rawXml === 'string') {
            payrollData = await xmlToJson(rawXml);
        }

        logger.info('Payroll System: Parsed Data', { data: JSON.stringify(payrollData) });

        // Validate Simulated "SOAP Envelope"
        if (!payrollData || !payrollData.PayrollRequest) {
            throw new Error('Invalid SOAP Envelope structure');
        }

        const employee = payrollData.PayrollRequest.Employee;

        if (!employee || !employee.PayrollID) {
            throw new Error('Missing Employee Data');
        }

        // Simulate Processing Success
        const responseXml = `
      <Soap:Envelope xmlns:Soap="http://schemas.xmlsoap.org/soap/envelope/">
        <Soap:Body>
          <PayrollResponse>
            <Status>Success</Status>
            <TransactionID>TRX-${Math.floor(Math.random() * 100000)}</TransactionID>
            <Message>Payroll Setup Completed for ${employee.FullName}</Message>
          </PayrollResponse>
        </Soap:Body>
      </Soap:Envelope>
    `;

        res.set('Content-Type', 'text/xml');
        res.send(responseXml.trim());

    } catch (error) {
        logger.error('Payroll System: Error processing request', { error: error.message });
        res.status(500).send(`
      <Soap:Fault>
        <Code>Server</Code>
        <Message>${error.message}</Message>
      </Soap:Fault>
    `);
    }
});

module.exports = router;
