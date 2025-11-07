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

// COMPLETELY CLEAR AND RESET DATA
localStorage.removeItem("reports");
let reports = [];

// Fix any data issues
function fixReportData() {
    reports.forEach(report => {
        // Ensure all fields are strings
        if (report) {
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
            
            // Fix coordinates
            if (!report.coordinates || typeof report.coordinates !== 'object') {
                report.coordinates = { lat: -6.2, lng: 106.8 };
            }
        }
    });
}

// Fungsi filter reports - SAFE VERSION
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

// Add fresh sample data
reports = [
    {
        id: "sample-" + Date.now(),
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

fixReportData();
saveReports();

function saveReports() {
    localStorage.setItem("reports", JSON.stringify(reports));
}