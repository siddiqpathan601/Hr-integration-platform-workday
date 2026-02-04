const axios = require('axios');
const logger = require('../utils/logger');
const { validateEmployeeData } = require('../utils/validator');

const HIRING_API_URL = 'http://localhost:3000/api/hiring';
const WORKDAY_API_URL = 'http://localhost:3000/api/workday/employees';

const runInboundIntegration = async () => {
    logger.info('Inbound: Starting Hiring -> Workday integration job');

    try {
        // 1. Fetch New Hires
        const response = await axios.get(`${HIRING_API_URL}/new-hires`);
        const newHires = response.data;
        logger.info(`Inbound: Found ${newHires.length} new hires`);

        if (newHires.length === 0) return;

        for (const hire of newHires) {
            // 2. Validate Data
            const validation = validateEmployeeData(hire);
            if (!validation.isValid) {
                logger.error(`Inbound: Validation failed for ${hire.employeeId}`, { errors: validation.errors });
                continue; // Skip invalid records
            }

            // 3. Send to Workday (Central Hub)
            try {
                await axios.post(WORKDAY_API_URL, hire);
                logger.info(`Inbound: Successfully pushed ${hire.employeeId} to Workday`);

                // 4. Mark as Integrated in Hiring System
                await axios.post(`${HIRING_API_URL}/mark-integrated/${hire.employeeId}`);

            } catch (wdError) {
                logger.error(`Inbound: Failed to push ${hire.employeeId} to Workday`, {
                    error: wdError.message
                });
            }
        }

    } catch (error) {
        logger.error('Inbound: Job Failed', { error: error.message });
    }
};

module.exports = { runInboundIntegration };
