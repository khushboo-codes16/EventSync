// Database functions - these interact with your backend API

// Base URL for API - update this to match your server URL
const API_BASE_URL = 'http://localhost:3001/api';

// Save event report to database
async function saveEventReport(report) {
    try {
        const response = await fetch(`${API_BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(report)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save report');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error saving event report:', error);
        throw error;
    }
}

// Get all event reports from database
async function getEventReports() {
    try {
        const response = await fetch(`${API_BASE_URL}/events`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch reports');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching event reports:', error);
        throw error;
    }
}

// Get a specific event report by ID
async function getEventReportById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/events/${id}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch report');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching event report:', error);
        throw error;
    }
}

// Update an existing event report
async function updateEventReport(id, report) {
    try {
        const response = await fetch(`${API_BASE_URL}/events/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(report)
        });
        
        if (!response.ok) {
            throw new Error('Failed to update report');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error updating event report:', error);
        throw error;
    }
}

// Delete an event report
async function deleteEventReport(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/events/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete report');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error deleting event report:', error);
        throw error;
    }
}