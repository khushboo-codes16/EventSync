// Main application logic
document.addEventListener('DOMContentLoaded', function() {
    const generateBtn = document.getElementById('generateReport');
    const saveBtn = document.getElementById('saveReport');
    const downloadBtn = document.getElementById('downloadReport');
    const shareBtn = document.getElementById('shareReport');
    const reportOutput = document.getElementById('reportOutput');
    const fileInput = document.getElementById('fileInput');
    const imageUpload = document.getElementById('imageUpload');
    const imagePreview = document.getElementById('imagePreview');
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const searchInput = document.getElementById('searchReports');
    const filterSelect = document.getElementById('filterType');
    const savedReportsList = document.getElementById('savedReportsList');
    const modal = document.getElementById('actionModal');
    const closeModal = document.querySelector('.close');
    
    let uploadedImages = [];
    let currentReport = null;
    let savedReports = [];
    
    // Initialize the application
    function init() {
        setupEventListeners();
        setMinimumDate();
        loadSavedReports();
    }
    
    // Set today's date as minimum for date picker
    function setMinimumDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('eventDate').setAttribute('min', today);
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Tab switching
        tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                
                // Update active tab button
                tabButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Update active tab content
                tabContents.forEach(content => content.classList.remove('active'));
                document.getElementById(`${tabId}-tab`).classList.add('active');
                
                // Load saved reports if on saved tab
                if (tabId === 'saved') {
                    loadSavedReports();
                }
            });
        });
        
        // Image upload handling
        imageUpload.addEventListener('click', function() {
            fileInput.click();
        });
        
        fileInput.addEventListener('change', handleImageUpload);
        
        // Generate report
        generateBtn.addEventListener('click', generateReport);
        
        // Save report
        saveBtn.addEventListener('click', saveReport);
        
        // Download report
        downloadBtn.addEventListener('click', function() {
            if (currentReport) {
                showModal('Download Report', currentReport);
            }
        });
        
        // Share report
        shareBtn.addEventListener('click', function() {
            if (currentReport) {
                showModal('Share Report', currentReport);
            }
        });
        
        // Search and filter
        searchInput.addEventListener('input', filterReports);
        filterSelect.addEventListener('change', filterReports);
        
        // Modal close
        closeModal.addEventListener('click', function() {
            modal.style.display = 'none';
        });
        
        window.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    // Handle image upload
    function handleImageUpload(e) {
        const files = e.target.files;
        if (files.length === 0) return;
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (!file.type.match('image.*')) continue;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadedImages.push({
                    src: e.target.result,
                    name: file.name,
                    type: file.type
                });
                updateImagePreview();
            };
            reader.readAsDataURL(file);
        }
    }
    
    // Update image preview
    function updateImagePreview() {
        imagePreview.innerHTML = '';
        uploadedImages.forEach((img, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${img.src}" alt="Preview">
                <div class="remove" data-index="${index}">
                    <i class="fas fa-times"></i>
                </div>
            `;
            imagePreview.appendChild(previewItem);
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.preview-item .remove').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                removeImage(index);
            });
        });
    }
    
    // Remove image from preview
    function removeImage(index) {
        uploadedImages.splice(index, 1);
        updateImagePreview();
    }

    // Template configurations
const reportTemplates = {
    default: {
        overview: "The {eventType} was successfully organized and executed according to plan. Participants were engaged throughout the activities.",
        activities: "Based on the event description, key activities included various sessions and interactions that kept attendees engaged and productive.",
        outcomes: "The event achieved its primary objectives and received positive feedback from attendees.",
        insights: "Consider incorporating more interactive elements in future events based on participant feedback.",
        conclusion: "This event was a success and similar events should be considered in the future."
    },
    professional: {
        overview: "The {eventType} titled '{eventName}' was conducted on {formattedDate} at {eventLocation}. The event was organized by {organizer} and attended by participants from various backgrounds.",
        activities: "The event featured several key activities including presentations, panel discussions, and networking sessions. These were designed to facilitate knowledge sharing and professional connections.",
        outcomes: "Key outcomes included enhanced participant knowledge, new professional connections, and actionable insights for future implementation.",
        insights: "Analysis indicates that the most valuable sessions were those with interactive elements. Future events should prioritize participant engagement through workshops and Q&A sessions.",
        conclusion: "The event successfully met its objectives and provided significant value to attendees. Continued investment in similar events is recommended."
    },
    academic: {
        overview: "This report documents the {eventType} that took place on {formattedDate} at {eventLocation}. The event was organized under the auspices of {organizer}.",
        activities: "The academic program included presentations of research findings, theoretical discussions, and methodological workshops. Participants engaged in critical analysis of the subject matter.",
        outcomes: "The event resulted in the dissemination of new research findings, cross-institutional collaborations, and identification of future research directions.",
        insights: "Analysis suggests that extended time for discussion following presentations would enhance the academic value of future events.",
        conclusion: "The academic {eventType} successfully facilitated knowledge exchange and identified promising avenues for future research."
    },
    creative: {
        overview: "The creative gathering '{eventName}' brought together innovative minds on {formattedDate} at the inspiring venue of {eventLocation}. Organized by {organizer}, this event sparked imagination and collaboration.",
        activities: "Participants engaged in brainstorming sessions, hands-on workshops, and collaborative projects designed to foster creativity and innovation.",
        outcomes: "The event generated numerous innovative ideas, forged new creative partnerships, and inspired participants to approach challenges from fresh perspectives.",
        insights: "The most successful elements were those that encouraged experimentation and risk-taking in a supportive environment.",
        conclusion: "This creative convening successfully achieved its goal of inspiring innovation and collaboration among participants."
    },
    minimalist: {
        overview: "{eventName} took place on {formattedDate} at {eventLocation}. Organized by {organizer}.",
        activities: "Key activities occurred as planned.",
        outcomes: "Objectives were achieved.",
        insights: "Notable observations were recorded.",
        conclusion: "The event was successful."
    }
};

// Apply template to report
function applyTemplate(templateKey, eventData) {
    const template = reportTemplates[templateKey] || reportTemplates.default;
    const reportContent = {};
    
    for (const [key, value] of Object.entries(template)) {
        reportContent[key] = value
            .replace(/{eventName}/g, eventData.eventName)
            .replace(/{eventType}/g, eventData.eventType)
            .replace(/{formattedDate}/g, eventData.formattedDate)
            .replace(/{eventLocation}/g, eventData.eventLocation)
            .replace(/{organizer}/g, eventData.organizer);
    }
    
    return reportContent;
}

// Update the generateReport function to use templates
function generateReport() {
    // Get form values
    const eventName = document.getElementById('eventName').value;
    const eventDate = document.getElementById('eventDate').value;
    const eventLocation = document.getElementById('eventLocation').value;
    const organizer = document.getElementById('organizer').value;
    const eventType = document.getElementById('eventType').value;
    const eventDescription = document.getElementById('eventDescription').value;
    const templateKey = document.getElementById('reportTemplate').value;
    
    // Basic validation
    if (!eventName || !eventDate || !eventLocation || !organizer) {
        alert('Please fill in all required fields: Event Name, Date, Location, and Organizer');
        return;
    }
    
    // Format date
    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Prepare event data for template
    const eventData = {
        eventName,
        eventType,
        formattedDate,
        eventLocation,
        organizer,
        eventDescription
    };
    
    // Apply selected template
    const reportContent = applyTemplate(templateKey, eventData);
    
    // If user provided a description, enhance the template with it
    if (eventDescription) {
        reportContent.overview = eventDescription + " " + reportContent.overview;
    }
    
    // Create report object
    currentReport = {
        eventName,
        eventDate,
        formattedDate,
        eventLocation,
        organizer,
        eventType,
        eventDescription,
        images: uploadedImages,
        reportContent,
        generatedAt: new Date().toISOString(),
        templateUsed: templateKey
    };
    
    // Generate report HTML
    const reportHTML = generateReportHTML(currentReport);
    
    // Display report
    reportOutput.innerHTML = reportHTML;
    
    // Enable buttons
    saveBtn.disabled = false;
    downloadBtn.disabled = false;
    shareBtn.disabled = false;
}
    
    // Generate report
    function generateReport() {
        // Get form values
        const eventName = document.getElementById('eventName').value;
        const eventDate = document.getElementById('eventDate').value;
        const eventLocation = document.getElementById('eventLocation').value;
        const organizer = document.getElementById('organizer').value;
        const eventType = document.getElementById('eventType').value;
        const eventDescription = document.getElementById('eventDescription').value;
        
        // Basic validation
        if (!eventName || !eventDate || !eventLocation || !organizer) {
            alert('Please fill in all required fields: Event Name, Date, Location, and Organizer');
            return;
        }
        
        // Format date
        const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Generate report content based on description and images
        const reportContent = generateReportContent(eventDescription, uploadedImages);
        
        // Create report object
        currentReport = {
            eventName,
            eventDate,
            formattedDate,
            eventLocation,
            organizer,
            eventType,
            eventDescription,
            images: uploadedImages,
            reportContent,
            generatedAt: new Date().toISOString()
        };
        
        // Generate report HTML
        const reportHTML = `
            <div class="report-header">
                <h2 class="report-title">${eventName} - Event Report</h2>
                <p class="report-date">${formattedDate}</p>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-info-circle"></i> Event Details</h3>
                <p><strong>Location:</strong> ${eventLocation}</p>
                <p><strong>Organizer:</strong> ${organizer}</p>
                <p><strong>Event Type:</strong> ${eventType.charAt(0).toUpperCase() + eventType.slice(1)}</p>
            </div>
            
            ${uploadedImages.length > 0 ? `
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-camera"></i> Event Photos</h3>
                <div class="report-images">
                    ${uploadedImages.map(img => `<img src="${img.src}" alt="Event photo" style="max-width: 200px; margin: 5px; border-radius: 8px;">`).join('')}
                </div>
            </div>
            
            <div class="ai-analysis">
                <div class="ai-title">
                    <i class="fas fa-robot"></i> AI Analysis
                </div>
                <p>Based on image analysis, we've detected event highlights and generated additional insights to enhance your report.</p>
            </div>
            ` : ''}
            
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-align-left"></i> Event Overview</h3>
                <p>${reportContent.overview}</p>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-tasks"></i> Key Activities</h3>
                <p>${reportContent.activities}</p>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-chart-line"></i> Outcomes & Achievements</h3>
                <p>${reportContent.outcomes}</p>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-lightbulb"></i> Insights & Recommendations</h3>
                <p>${reportContent.insights}</p>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title"><i class="fas fa-check-circle"></i> Conclusion</h3>
                <p>${reportContent.conclusion}</p>
            </div>
        `;
        
        // Display report
        reportOutput.innerHTML = reportHTML;
        
        // Enable buttons
        saveBtn.disabled = false;
        downloadBtn.disabled = false;
        shareBtn.disabled = false;
    }
    
    // Save report to database
    function saveReport() {
        if (!currentReport) return;
    
        // Add timestamp if not present
        if (!currentReport.createdAt) {
            currentReport.createdAt = new Date().toISOString();
        }
    
        // Save to database
        saveEventReport(currentReport)
            .then(result => {
                alert('Report saved successfully!');
                console.log('Report saved with ID:', result._id);
                currentReport._id = result._id; // Store the ID for future reference
            
                // Add to saved reports list
                savedReports.unshift(currentReport);
            
                // If on saved tab, refresh the list
                if (document.getElementById('saved-tab').classList.contains('active')) {
                    loadSavedReports();
                }
            })
            .catch(error => {
                console.error('Error saving report:', error);
                alert('Error saving report. Please try again.');
            });
    }
    
    // Load saved reports from database
    function loadSavedReports() {
        getEventReports()
            .then(reports => {
                savedReports = reports;
                displaySavedReports(reports);
            })
            .catch(error => {
                console.error('Error loading reports:', error);
                savedReportsList.innerHTML = '<p class="error">Error loading reports. Please try again.</p>';
            });
    }
    
// Display saved reports in the list
function displaySavedReports(reports) {
    if (reports.length === 0) {
        savedReportsList.innerHTML = `
            <p class="placeholder-text">
                <i class="fas fa-database"></i>
                No saved reports found
            </p>
        `;
        return;
    }
    
    savedReportsList.innerHTML = '';
    
    reports.forEach(report => {
        const reportItem = document.createElement('div');
        reportItem.className = 'report-item';
        reportItem.innerHTML = `
            <div class="report-info">
                <h3 class="report-item-title">${report.eventName}</h3>
                <p class="report-item-details">
                    ${report.formattedDate} | ${report.eventLocation} | ${report.eventType}
                </p>
                <p class="report-item-template">Template: ${report.templateUsed || 'Default'}</p>
            </div>
            <div class="report-actions">
                <button class="report-action-btn view-btn" data-id="${report._id}">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="report-action-btn action-btn" data-id="${report._id}">
                    <i class="fas fa-download"></i> Actions
                </button>
            </div>
        `;
        
        savedReportsList.appendChild(reportItem);
    });
    
    // Add event listeners to buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const reportId = this.getAttribute('data-id');
            viewReport(reportId);
        });
    });
    
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const reportId = this.getAttribute('data-id');
            const report = savedReports.find(r => r._id === reportId);
            if (report) {
                showModal('Report Actions', report);
            }
        });
    });
}
    
    // View a saved report
    function viewReport(reportId) {
        const report = savedReports.find(r => r._id === reportId);
        if (!report) return;
        
        // Switch to create tab
        tabButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector('[data-tab="create"]').classList.add('active');
        
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById('create-tab').classList.add('active');
        
        // Fill form with report data
        document.getElementById('eventName').value = report.eventName;
        document.getElementById('eventDate').value = report.eventDate;
        document.getElementById('eventLocation').value = report.eventLocation;
        document.getElementById('organizer').value = report.organizer;
        document.getElementById('eventType').value = report.eventType;
        document.getElementById('eventDescription').value = report.eventDescription;
        
        // Set images
        uploadedImages = report.images || [];
        updateImagePreview();
        
        // Set as current report and generate
        currentReport = report;
        generateReport();
    }
    
    // Filter reports based on search and filter
    function filterReports() {
        const searchTerm = searchInput.value.toLowerCase();
        const filterValue = filterSelect.value;
        
        const filteredReports = savedReports.filter(report => {
            const matchesSearch = report.eventName.toLowerCase().includes(searchTerm) || 
                                report.eventLocation.toLowerCase().includes(searchTerm) ||
                                report.organizer.toLowerCase().includes(searchTerm);
            
            const matchesFilter = filterValue === '' || report.eventType === filterValue;
            
            return matchesSearch && matchesFilter;
        });
        
        displaySavedReports(filteredReports);
    }
    
    // Show modal for report actions
    function showModal(title, report) {
        document.getElementById('modalTitle').textContent = title;
        
        // Set up modal actions
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <p>You selected: <strong>${report.eventName}</strong></p>
            <div class="modal-actions">
                <button class="modal-btn" data-action="pdf" data-id="${report._id || ''}">
                    <i class="fas fa-file-pdf"></i> Download as PDF
                </button>
                <button class="modal-btn" data-action="doc" data-id="${report._id || ''}">
                    <i class="fas fa-file-word"></i> Download as DOC
                </button>
                <button class="modal-btn" data-action="drive" data-id="${report._id || ''}">
                    <i class="fab fa-google-drive"></i> Upload to Google Drive
                </button>
                <button class="modal-btn" data-action="email" data-id="${report._id || ''}">
                    <i class="fas fa-envelope"></i> Send via Email
                </button>
            </div>
        `;
        
        // Add event listeners to modal buttons
        modal.querySelectorAll('.modal-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const action = this.getAttribute('data-action');
                const reportId = this.getAttribute('data-id');
                handleReportAction(action, reportId || report);
            });
        });
        
        modal.style.display = 'block';
    }
    
    // Handle report actions
    function handleReportAction(action, report) {
        switch (action) {
            case 'pdf':
                downloadReportAsPDF(report);
                break;
            case 'doc':
                downloadReportAsDOC(report);
                break;
            case 'drive':
                uploadToGoogleDrive(report);
                break;
            case 'email':
                sendReportViaEmail(report);
                break;
        }
        
        modal.style.display = 'none';
    }
    
    // Download report as PDF
function downloadReportAsPDF(report) {
    try {
        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        
        // Generate HTML content for the PDF
        const pdfContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${report.eventName} - Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .section { margin-bottom: 20px; }
                    .section-title { font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 10px; }
                    .event-image { max-width: 300px; margin: 10px; border-radius: 5px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>${report.eventName}</h1>
                    <p>${report.formattedDate}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Event Details</div>
                    <p><strong>Location:</strong> ${report.eventLocation}</p>
                    <p><strong>Organizer:</strong> ${report.organizer}</p>
                    <p><strong>Event Type:</strong> ${report.eventType}</p>
                </div>
                
                ${report.images && report.images.length > 0 ? `
                <div class="section">
                    <div class="section-title">Event Photos</div>
                    ${report.images.map(img => `<img src="${img.src}" class="event-image" alt="Event Photo">`).join('')}
                </div>
                ` : ''}
                
                <div class="section">
                    <div class="section-title">Event Overview</div>
                    <p>${report.reportContent.overview}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Key Activities</div>
                    <p>${report.reportContent.activities}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Outcomes & Achievements</div>
                    <p>${report.reportContent.outcomes}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Insights & Recommendations</div>
                    <p>${report.reportContent.insights}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Conclusion</div>
                    <p>${report.reportContent.conclusion}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Report Information</div>
                    <p>This report was generated using EVENTSYNC PRO on ${new Date().toLocaleDateString()}</p>
                </div>
            </body>
            </html>
        `;
        
        // Write content to the new window
        printWindow.document.write(pdfContent);
        printWindow.document.close();
        
        // Wait for images to load before printing
        setTimeout(() => {
            printWindow.print();
            // printWindow.close(); // Uncomment to automatically close after printing
        }, 500);
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
    }
}

// Download report as DOC
function downloadReportAsDOC(report) {
    try {
        // Create HTML content for the DOC
        const docContent = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" 
                  xmlns:w="urn:schemas-microsoft-com:office:word" 
                  xmlns="http://www.w3.org/TR/REC-html40">
            <head>
                <meta charset="utf-8">
                <title>${report.eventName} - Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .section { margin-bottom: 20px; }
                    .section-title { font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 10px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>${report.eventName}</h1>
                    <p>${report.formattedDate}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Event Details</div>
                    <p><strong>Location:</strong> ${report.eventLocation}</p>
                    <p><strong>Organizer:</strong> ${report.organizer}</p>
                    <p><strong>Event Type:</strong> ${report.eventType}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Event Overview</div>
                    <p>${report.reportContent.overview}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Key Activities</div>
                    <p>${report.reportContent.activities}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Outcomes & Achievements</div>
                    <p>${report.reportContent.outcomes}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Insights & Recommendations</div>
                    <p>${report.reportContent.insights}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Conclusion</div>
                    <p>${report.reportContent.conclusion}</p>
                </div>
                
                <div class="section">
                    <div class="section-title">Report Information</div>
                    <p>This report was generated using EVENTSYNC PRO on ${new Date().toLocaleDateString()}</p>
                </div>
            </body>
            </html>
        `;
        
        // Create a Blob from the HTML content
        const blob = new Blob([docContent], { type: 'application/msword' });
        
        // Create a download link
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${report.eventName.replace(/\s+/g, '_')}_Report.doc`;
        
        // Trigger the download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
    } catch (error) {
        console.error('Error generating DOC:', error);
        alert('Error generating DOC. Please try again.');
    }
}
    
    // Upload to Google Drive
    function uploadToGoogleDrive(report) {
        alert(`Uploading "${report.eventName}" to Google Drive. In a real application, this would use the Google Drive API.`);
        // Actual implementation would use the Google Drive API
    }
    
    // Send report via email
    function sendReportViaEmail(report) {
        const email = prompt('Enter email address to send the report to:');
        if (email) {
            alert(`Sending "${report.eventName}" to ${email}. In a real application, this would use an email API.`);
            // Actual implementation would use an email service
        }
    }
    
    // Initialize the application
    init();
});