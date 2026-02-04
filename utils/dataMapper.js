const xml2js = require('xml2js');

const builder = new xml2js.Builder();
const parser = new xml2js.Parser({ explicitArray: false });

const jsonToXml = (jsonObject) => {
    try {
        return builder.buildObject(jsonObject);
    } catch (err) {
        throw new Error('Error converting JSON to XML: ' + err.message);
    }
};

const xmlToJson = async (xmlString) => {
    try {
        return await parser.parseStringPromise(xmlString);
    } catch (err) {
        throw new Error('Error converting XML to JSON: ' + err.message);
    }
};

// Map Workday Data Format to Payroll System Format
const mapWorkdayToPayroll = (workdayData) => {
    return {
        PayrollID: workdayData.employeeId,
        FullName: workdayData.name,
        Designation: workdayData.role,
        AnnualCTC: workdayData.salary,
        JoiningDate: workdayData.doj,
        SourceSystem: 'Workday'
    };
};

module.exports = {
    jsonToXml,
    xmlToJson,
    mapWorkdayToPayroll
};
