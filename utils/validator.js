const validateEmployeeData = (data) => {
    const errors = [];
    const requiredFields = ['employeeId', 'name', 'role', 'salary', 'doj'];

    requiredFields.forEach(field => {
        if (!data[field]) {
            errors.push(`Missing required field: ${field}`);
        }
    });

    if (data.salary && isNaN(data.salary)) {
        errors.push('Salary must be a number');
    }

    // Basic date format check (YYYY-MM-DD or ISO)
    if (data.doj && isNaN(Date.parse(data.doj))) {
        errors.push('Invalid Date of Joining (doj) format');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

module.exports = {
    validateEmployeeData
};
