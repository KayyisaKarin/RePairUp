function addReport() {
    const editId = document.getElementById("editId").value;
    
    if (editId) {
        updateReport(editId);
        return;
    }

    // Variable untuk menyimpan data report
    const report = {
        id: Date.now().toString(),
        title: document.getElementById("judul").value,
        category: document.getElementById("kategori").value,
        description: document.getElementById("deskripsi").value,
        location: document.getElementById("lokasi").value,
        kecamatan: document.getElementById("kecamatan").value,
        kelurahan: document.getElementById("kelurahan").value,
        name: document.getElementById("nama").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("telepon").value,
        status: "pending",
        createdAt: new Date().toISOString(),
        coordinates: null,
    };

    // Minta izin lokasi ke device
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            // Berhasil dpt lokasi
            (pos) => {
                report.coordinates = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                };
                
                // Menyimpan ke Array dan Local Storage
                reports.unshift(report);
                saveReports();
                closeModal();
                applyFilters();
                updateStatus();
                initMap();
                alert("Report submitted successfully");
            },
            // Gagal dpt lokasi
            (err) => {
                console.warn("Failed to get location", err.message);
                // Use default coordinates if location access is denied
                report.coordinates = { lat: -6.2, lng: 106.8 };
                
                reports.unshift(report);
                saveReports();
                closeModal();
                applyFilters();
                updateStatus();
                initMap();
                alert("Report submitted successfully (with default location)");
            }
        );
    } else {
        // Browser doesn't support geolocation
        report.coordinates = { lat: -6.2, lng: 106.8 };
        
        reports.unshift(report);
        saveReports();
        closeModal();
        applyFilters();
        updateStatus();
        initMap();
        alert("Report submitted successfully");
    }
}

// Update existing report
function updateReport(id) {
    const reportIndex = reports.findIndex((r) => r.id === id);
    if (reportIndex !== -1) {
        reports[reportIndex] = {
            ...reports[reportIndex],
            title: document.getElementById("judul").value,
            category: document.getElementById("kategori").value,
            description: document.getElementById("deskripsi").value,
            location: document.getElementById("lokasi").value,
            kecamatan: document.getElementById("kecamatan").value,
            kelurahan: document.getElementById("kelurahan").value,
            name: document.getElementById("nama").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("telepon").value,
        };

        saveReports();
        closeModal();
        applyFilters();
        updateStatus();
        initMap();
        alert("Report updated successfully");
    }
}

// Menghapus Data Report Berdasarkan ID
function deleteReport(id) {
    const yakin = confirm("Are you sure you want to delete this report?");
    if (yakin) {
        reports = reports.filter((report) => report.id !== id);
        saveReports();
        applyFilters();
        updateStatus();
        initMap();
    }
}