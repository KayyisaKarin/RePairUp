let currentFilter = "all";
let currentSearch = "";

// Remove these duplicate declarations if they exist in your ui.js:
// const CATEGORY_TEXT = { ... }; // DELETE THIS
// const STATUS_TEXT = { ... };   // DELETE THIS

// Clean up any corrupted reports on load
function cleanUpReports() {
    const originalLength = reports.length;
    reports = reports.filter(report => {
        // Keep only reports with valid structure
        return report && 
               typeof report === 'object' &&
               report.id &&
               report.title !== undefined &&
               report.description !== undefined &&
               report.location !== undefined &&
               report.kecamatan !== undefined &&
               report.kelurahan !== undefined &&
               report.name !== undefined;
    });
    
    if (reports.length !== originalLength) {
        saveReports();
        console.log(`Cleaned up ${originalLength - reports.length} corrupted reports`);
    }
    
    // Also run the data fixer
    if (typeof fixReportData === 'function') {
        fixReportData();
    }
}

// Render Data
function renderReports(list = reports) {
    const container = document.getElementById("reportList");
    container.innerHTML = "";

    if (list.length === 0) {
        container.innerHTML = `
            <div class="no-reports">
                <p>No reports found</p>
            </div>
        `;
        return;
    }

    list.forEach((report) => {
        const card = document.createElement("div");
        card.className = "report-card";
        
        // Fix date display
        let displayDate = "Invalid Date";
        try {
            const date = new Date(report.createdAt);
            if (!isNaN(date.getTime())) {
                displayDate = date.toLocaleDateString("id-ID");
            }
        } catch (e) {
            console.error("Date parsing error:", e);
        }

        card.innerHTML = `
            <div class="report-header">
                <h3 class="report-title">${report.title}</h3>
                <span class="report-status status-${report.status}">${STATUS_TEXT[report.status]}</span>
            </div>

            <span class="report-category">${CATEGORY_TEXT[report.category]}</span>
            <p class="report-desc">${report.description}</p>

            <div class="report-meta">
                <div class="report-location">
                    <span>${report.location}</span>
                </div>
                <span>${displayDate}</span>
            </div>

            <div class="report-actions">
                <button class="btn-action btn-edit" onclick="editReport('${report.id}')">Edit</button>
                <button class="btn-action btn-detail" onclick="showDetail('${report.id}')">Detail</button>
                <button class="btn-action btn-delete" onclick="deleteReport('${report.id}')">Delete</button>
            </div>
        `;

        container.appendChild(card);
    });
}

// Update status counters
function updateStatus() {
    document.getElementById("stat-total").textContent = reports.length;
    document.getElementById("stat-pending").textContent = reports.filter(
        (report) => report.status === "pending"
    ).length;
    document.getElementById("stat-progress").textContent = reports.filter(
        (report) => report.status === "progress"
    ).length;
    document.getElementById("stat-resolved").textContent = reports.filter(
        (report) => report.status === "resolved"
    ).length;
}

// Filter buttons functionality
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll(".filter-btn");

    filterButtons.forEach((button) => {
        button.addEventListener("click", function () {
            // Remove active class from all buttons
            filterButtons.forEach((btn) => btn.classList.remove("active"));

            // Add active class to clicked button
            this.classList.add("active");

            // Get filter type from button text
            const filterText = this.textContent.toLowerCase();
            let status = "all";

            if (filterText === "waiting") status = "pending";
            else if (filterText === "in process") status = "progress";
            else if (filterText === "finished") status = "resolved";

            currentFilter = status;
            applyFilters();
        });
    });
}

// Search functionality
function setupSearch() {
    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", function (e) {
            currentSearch = e.target.value.trim();
            applyFilters();
        });
    }
}

// Apply both filters and search
function applyFilters() {
    const filteredReports = filterReports(currentFilter, currentSearch);
    renderReports(filteredReports);
}

// Edit report function
function editReport(id) {
    const report = reports.find((r) => r.id === id);
    if (report) {
        // Mengisi form dengan data yang telah ada
        document.getElementById("judul").value = report.title;
        document.getElementById("kategori").value = report.category;
        document.getElementById("deskripsi").value = report.description;
        document.getElementById("lokasi").value = report.location;
        document.getElementById("kecamatan").value = report.kecamatan;
        document.getElementById("kelurahan").value = report.kelurahan;
        document.getElementById("nama").value = report.name;
        document.getElementById("email").value = report.email;
        document.getElementById("telepon").value = report.phone;
        document.getElementById("editId").value = report.id;

        // Mengubah form ke mode edit
        const form = document.getElementById("addForm");
        form.querySelector(".btn-submit").textContent = "Update Report";

        openModal();
    }
}

// Show detail function
function showDetail(id) {
    const report = reports.find((r) => r.id === id);
    if (report) {
        openDetailModal(report);
    }
}

// Open detail modal
function openDetailModal(report) {
    const modal = document.getElementById("modalDetail");
    const content = document.getElementById("detailContent");

    // Fix date display for detail modal
    let displayDate = "Invalid Date";
    try {
        const date = new Date(report.createdAt);
        if (!isNaN(date.getTime())) {
            displayDate = date.toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        }
    } catch (e) {
        console.error("Date parsing error:", e);
    }

    content.innerHTML = `
        <div class="detail-section">
            <div class="detail-row">
                <div class="detail-label">Title</div>
                <div class="detail-value">${report.title}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Category</div>
                <div class="detail-value">${CATEGORY_TEXT[report.category]}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Status</div>
                <div class="detail-value status-${report.status}">${STATUS_TEXT[report.status]}</div>
            </div>
        </div>
        
        <div class="detail-section">
            <div class="detail-label">Description</div>
            <div class="detail-description">${report.description}</div>
        </div>
        
        <div class="detail-section">
            <div class="detail-row">
                <div class="detail-label">Location</div>
                <div class="detail-value">${report.location}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Subdistrict</div>
                <div class="detail-value">${report.kecamatan}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Ward</div>
                <div class="detail-value">${report.kelurahan}</div>
            </div>
            ${report.coordinates ? `
                <div class="detail-map">
                    <div>📍 Location Coordinates: ${report.coordinates.lat.toFixed(5)}, ${report.coordinates.lng.toFixed(5)}</div>
                </div>
            ` : ""}
        </div>
        
        <div class="detail-section">
            <div class="detail-row">
                <div class="detail-label">Reporter Name</div>
                <div class="detail-value">${report.name}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Email</div>
                <div class="detail-value">${report.email}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Phone</div>
                <div class="detail-value">${report.phone}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Date Submitted</div>
                <div class="detail-value">${displayDate}</div>
            </div>
        </div>
        
        <div class="detail-actions" style="margin-top: 1.5rem; display: flex; gap: 0.5rem;">
            <button class="btn-action btn-edit" onclick="editReport('${report.id}'); closeDetailModal();" style="flex: 1;">Edit Report</button>
            <button class="btn-action btn-delete" onclick="deleteReport('${report.id}'); closeDetailModal();" style="flex: 1;">Delete Report</button>
        </div>
    `;

    modal.style.display = "flex";
}

// Close detail modal
function closeDetailModal() {
    const modal = document.getElementById("modalDetail");
    modal.style.display = "none";
}

// Modal functions
const modal = document.getElementById("modalTambah");
const form = document.getElementById("addForm");

function openModal() {
    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
    // Reset form
    form.reset();
    document.getElementById("editId").value = "";
    form.querySelector(".btn-submit").textContent = "Submit Report";
}

// Form submission (handle both add and edit)
form.addEventListener("submit", (e) => {
    e.preventDefault();
    addReport();
});

// Menghapus Data Report Berdasarkan ID - FIXED VERSION
function deleteReport(id) {
    const yakin = confirm("Are you sure you want to delete this report?");
    if (yakin) {
        // Find the report first to debug
        const reportToDelete = reports.find(report => report.id === id);
        console.log("Deleting report:", reportToDelete);
        
        // Filter out the report to delete
        reports = reports.filter((report) => {
            // Use strict comparison and handle undefined
            if (report && report.id) {
                return report.id !== id;
            }
            return true; // Keep reports without valid IDs
        });
        
        console.log("Remaining reports:", reports);
        saveReports();
        applyFilters();
        updateStatus();
        initMap();
        alert("Report deleted successfully");
    }
}

// Initialize everything when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
    cleanUpReports(); // Add this line
    renderReports();
    updateStatus();
    setupFilterButtons();
    setupSearch();
});


// Review Section Functions
function renderReviews() {
    const container = document.getElementById("reviewList");
    if (!container) return;
    
    container.innerHTML = "";

    if (reviews.length === 0) {
        container.innerHTML = `
            <div class="no-reviews">
                <p>No reviews yet. Be the first to share your experience!</p>
            </div>
        `;
        return;
    }

    reviews.forEach((review) => {
        const card = document.createElement("div");
        card.className = "review-card";
        
        // Generate star rating
        const stars = generateStars(review.rating);
        
        // Format date
        let displayDate = "Invalid Date";
        try {
            const date = new Date(review.createdAt);
            if (!isNaN(date.getTime())) {
                displayDate = date.toLocaleDateString("id-ID");
            }
        } catch (e) {
            console.error("Date parsing error:", e);
        }

        card.innerHTML = `
            <div class="review-header">
                <div class="reviewer-info">
                    <div class="reviewer-name">${review.name}</div>
                    <div class="review-date">${displayDate}</div>
                </div>
                <div class="review-rating">
                    ${stars}
                </div>
            </div>
            <p class="review-comment">${review.comment}</p>
            <div class="review-actions">
                <button class="btn-action btn-delete" onclick="deleteReview('${review.id}')">Delete</button>
            </div>
        `;

        container.appendChild(card);
    });
}

function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<span class="star filled">★</span>';
        } else {
            stars += '<span class="star">★</span>';
        }
    }
    return stars;
}

function addReview() {
    const review = {
        id: Date.now().toString(),
        name: document.getElementById("reviewName").value,
        rating: parseInt(document.getElementById("reviewRating").value),
        comment: document.getElementById("reviewComment").value,
        createdAt: new Date().toISOString()
    };

    reviews.unshift(review);
    saveReports();
    closeReviewModal();
    renderReviews();
    alert("Review submitted successfully!");
}

function deleteReview(id) {
    const yakin = confirm("Are you sure you want to delete this review?");
    if (yakin) {
        reviews = reviews.filter((review) => review.id !== id);
        saveReports();
        renderReviews();
    }
}

function openReviewModal() {
    document.getElementById("modalReview").style.display = "flex";
    // Reset stars to default
    resetStarRating();
}

function closeReviewModal() {
    document.getElementById("modalReview").style.display = "none";
    document.getElementById("addReviewForm").reset();
    resetStarRating();
}

function resetStarRating() {
    const stars = document.querySelectorAll('.rating-star');
    const ratingInput = document.getElementById('reviewRating');
    ratingInput.value = "5";
    
    stars.forEach((star, index) => {
        if (index < 5) {
            star.classList.add('active');
        }
    });
}

// Star rating functionality - FIXED VERSION
function setupStarRating() {
    const stars = document.querySelectorAll('.rating-star');
    const ratingInput = document.getElementById('reviewRating');
    
    // Initialize with 5 stars
    resetStarRating();
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            ratingInput.value = rating;
            
            // Update star display
            stars.forEach(s => {
                const starRating = parseInt(s.dataset.rating);
                if (starRating <= rating) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
        });
    });
}

// Update your DOMContentLoaded to include reviews
document.addEventListener("DOMContentLoaded", () => {
    cleanUpReports();
    renderReports();
    updateStatus();
    setupFilterButtons();
    setupSearch();
    renderReviews();
    setupStarRating();
    
    // Add review form submission
    const reviewForm = document.getElementById('addReviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addReview();
        });
    }
});


// Global functions
window.editReport = editReport;
window.showDetail = showDetail;
window.deleteReport = deleteReport;
window.openModal = openModal;
window.closeModal = closeModal;
window.closeDetailModal = closeDetailModal;
window.applyFilters = applyFilters;
window.updateStatus = updateStatus;
