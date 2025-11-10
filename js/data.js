// Kategori
const CATEGORY_TEXT = {
    jalan: "Roads & Infrastructure",
    kebersihan: "Cleanliness",
    lampu: "Lights",
    drainase: "Drainage",
    fasilitas: "Public Facilities",
    lainnya: "Others"
};

const STATUS_TEXT = {
    pending: "Waiting",
    progress: "Processing",
    resolved: "Finished"
};

let reports = JSON.parse(localStorage.getItem("reports")) || [];

// Review Data - ADD THIS SECTION
let reviews = JSON.parse(localStorage.getItem("reviews")) || [];

// Fix report data
function fixReportData() {
    reports.forEach(report => {
        // Ensure all fields are strings
        report.title = String(report.title || "");
        report.description = String(report.description || "");
        report.location = String(report.location || "");
        report.kecamatan = String(report.kecamatan || "");
        report.kelurahan = String(report.kelurahan || "");
        report.name = String(report.name || "");
        report.email = String(report.email || "");
        report.phone = String(report.phone || "");
        report.category = String(report.category || "lainnya");
        report.status = String(report.status || "pending");
        
        // Fix date
        if (!report.createdAt || isNaN(new Date(report.createdAt).getTime())) {
            report.createdAt = new Date().toISOString();
        }
        
        // Ensure coordinates exist
        if (!report.coordinates || typeof report.coordinates !== 'object') {
            report.coordinates = { lat: -6.2, lng: 106.8 };
        }
    });
}

// Fix review data - ADD THIS FUNCTION
function fixReviewData() {
    reviews.forEach(review => {
        // Ensure all fields are correct
        review.name = String(review.name || "");
        review.comment = String(review.comment || "");
        review.rating = parseInt(review.rating) || 5;
        
        // Fix date
        if (!review.createdAt || isNaN(new Date(review.createdAt).getTime())) {
            review.createdAt = new Date().toISOString();
        }
    });
}

// Fungsi filter reports
function filterReports(status = "all", searchTerm = "") {
    let filtered = reports.filter(report => report && typeof report === 'object');

    // Filter by status
    if (status !== "all") {
        filtered = filtered.filter((report) => report.status === status);
    }

    // Filter by search term
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter((report) => {
            // Safe string conversion
            const title = String(report.title || "").toLowerCase();
            const description = String(report.description || "").toLowerCase();
            const location = String(report.location || "").toLowerCase();
            const kecamatan = String(report.kecamatan || "").toLowerCase();
            const kelurahan = String(report.kelurahan || "").toLowerCase();
            const name = String(report.name || "").toLowerCase();
            const categoryText = CATEGORY_TEXT[report.category] || "";
            const category = categoryText.toLowerCase();

            return (
                title.includes(term) ||
                description.includes(term) ||
                location.includes(term) ||
                kecamatan.includes(term) ||
                kelurahan.includes(term) ||
                name.includes(term) ||
                category.includes(term)
            );
        });
    }

    return filtered;
}

// Data sample untuk testing
if (reports.length === 0) {
    reports = [
        {
            id: "1",
            title: "Potholes in Main Street",
            category: "jalan",
            description: "Large potholes causing traffic issues",
            location: "Jl. Sudirman No.123",
            kecamatan: "Jonggol",
            kelurahan: "Sukasirna",
            name: "John Doe",
            email: "john@example.com",
            phone: "08123456789",
            status: "pending",
            createdAt: new Date().toISOString(),
            coordinates: { lat: -6.2, lng: 106.8 }
        }
    ];
}

// Add sample reviews if empty
if (reviews.length === 0) {
    reviews = [
        {
            id: "review-1",
            name: "John Doe",
            rating: 5,
            comment: "Great platform! My road issue was resolved within 2 days. Very efficient service!",
            createdAt: new Date().toISOString()
        },
        {
            id: "review-2",
            name: "Sarah Smith",
            rating: 4,
            comment: "Easy to use and the response was quick. Would recommend to others!",
            createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
        }
    ];
}

// Fix any existing data
fixReportData();
fixReviewData();
saveReports();

function saveReports() {
    localStorage.setItem("reports", JSON.stringify(reports));
    localStorage.setItem("reviews", JSON.stringify(reviews));
}