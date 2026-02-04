const axios = require('axios');
const logger = require('../utils/logger');
const { jsonToXml, mapWorkdayToPayroll } = require('../utils/dataMapper');

const PAYROLL_API_URL = 'http://localhost:3000/api/payroll/process-payroll';

const sendToPayroll = async (employeeData) => {
    logger.info(`Outbound: Starting payroll integration for ${employeeData.employeeId}`);

    try {
        // 1. Map Data
        const payrollJson = mapWorkdayToPayroll(employeeData);

        // 2. Convert to XML (Wrap in SOAP Envelope)
        const soapEnvelope = {
            'Soap:Envelope': {
                $: { 'xmlns:Soap': 'http://schemas.xmlsoap.org/soap/envelope/' },
                'Soap:Body': {
                    'PayrollRequest': {
                        'Employee': payrollJson
                    }
                }
            }
        };

        const xmlPayload = jsonToXml(soapEnvelope);
        logger.info('Outbound: Generated XML Payload', { payload: xmlPayload });

        // 3. Send to Payroll System
        const response = await axios.post(PAYROLL_API_URL, xmlPayload, {
            headers: { 'Content-Type': 'text/xml' }
        });

        logger.info('Outbound: Payroll System Response', { status: response.status, data: response.data });
        return true;

    } catch (error) {
        logger.error('Outbound: Integration Failed', {
            employeeId: employeeData.employeeId,
            error: error.message,
            response: error.response ? error.response.data : 'No response'
        });
        return false;
    }
};

module.exports = { sendToPayroll };
