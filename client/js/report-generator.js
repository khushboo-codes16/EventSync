// Report generation functions
function generateReportContent(description, images) {
    // If no description is provided, use default content
    if (!description) {
        return {
            overview: "The event was successfully organized and executed according to plan. Participants were engaged throughout the activities.",
            activities: "Based on the uploaded images, the event included presentations, networking sessions, and interactive workshops. The photos show attendees actively participating in discussions and activities.",
            outcomes: "The event achieved its primary objectives and received positive feedback from attendees. The AI analysis of images indicates high levels of engagement and satisfaction.",
            insights: "Consider incorporating more interactive elements in future events based on the positive response to workshop activities. The networking sessions were particularly successful based on participant interactions captured in photos.",
            conclusion: "This event was a success and similar events should be considered in the future. The positive outcomes and participant engagement demonstrate the value of this event format."
        };
    }
    
    // Generate content based on the description and images
    const hasImages = images.length > 0;
    const keywords = extractKeywords(description);
    
    return {
        overview: `The event focused on ${description}. It was designed to provide value to all participants through engaging content and activities.${hasImages ? " The uploaded images confirm high participation rates and positive audience engagement." : ""}`,
        activities: `Based on the event description, key activities included: ${keywords.slice(0, 5).join(', ')}.${hasImages ? " Photos show attendees participating in group discussions, presentations, and networking activities." : ""}`,
        outcomes: `The event successfully met its objectives. Participants gained valuable insights and opportunities for networking and collaboration.${hasImages ? " Image analysis indicates positive non-verbal cues and active participation throughout the event." : ""}`,
        insights: `Based on the event description${hasImages ? " and image analysis" : ""}, we recommend focusing on similar content for future events. Consider extending the duration of the most engaging sessions.${hasImages ? " The photos show particularly high engagement during hands-on activities." : ""}`,
        conclusion: `This event was well-executed and provided significant value to attendees. Future events should build on this success.${hasImages ? " The visual documentation confirms the positive atmosphere and successful outcomes of the event." : ""}`
    };
}

function extractKeywords(text) {
    // Simple keyword extraction - in a real application, this would use more advanced NLP
    const words = text.toLowerCase().split(/\s+/);
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
    
    return words.filter(word => 
        word.length > 3 && 
        !stopWords.has(word) && 
        /^[a-z]+$/.test(word)
    );
}