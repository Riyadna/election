import React, { useEffect, useState, useRef } from 'react';
import { IoChevronDown } from 'react-icons/io5';
import '../Design/SelectDistrict.css';

const SelectDistrict = () => {
  const [districts, setDistricts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [country, setCountry] = useState(null);
  const wrapperRef = useRef(null);

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  // Fetch country + districts
  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const countryRes = await fetch("http://localhost:8080/User/country");
        const countryData = await countryRes.json();

        if (!countryData || !countryData.country_name) {
          alert("No country found. Please select country first."); 
          window.location.href = "/selectCountry";
          return;
        }
        setCountry(countryData);

        const districtRes = await fetch(
          `http://localhost:8080/User/districtName?countryId=${countryData.country_id}`
        );
        const districtData = await districtRes.json();

        if (districtData.status === "success" && Array.isArray(districtData.districts)) {
          setDistricts(districtData.districts);
        } else {
          alert("⚠️ No districts found for this country.");
        }
      } catch (error) {
        console.error("Error fetching districts:", error);
      }
    };
    fetchDistricts();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered districts
  const filteredDistricts = showDropdown
    ? districts.filter(d =>
        search ? d.district_name.toLowerCase().includes(search.toLowerCase()) : true
      )
    : [];

  // Select district
  const handleSelect = (district) => {
    setSelectedDistrict(district);
    setSearch(district.district_name);
    setShowDropdown(false);
  };

  // Save district
  const handleNext = async () => {
    if (!selectedDistrict || !country) return;

    try {
      const res = await fetch("http://localhost:8080/User/selectedDistrict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          districtId: selectedDistrict.district_id,
          countryId: country.country_id
        }),
      });

      const data = await res.json();
      if (data.status === "success") {
        setPopupMessage("✅ District successfully selected");
        setShowPopup(true);
      } else if (data.status === "exists") {
        setPopupMessage(data.message);
        setShowPopup(true);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Error saving district:", error);
    }
  };

  return (
    <div className="select-district-page">
      <div className="page-overlay"></div>

      <div className="page-header">
        <span className="dot"></span>
        <span>{country?.country_name}</span>
      </div>

      <div className="district-card" ref={wrapperRef}>
        <h2 className="card-title">Select District</h2>
        <label className="district-label">District Name</label>

        <div className="search-container">
          <div className="search-box" onClick={() => setShowDropdown(true)}>
            <input
              type="text"
              placeholder="Select District"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowDropdown(true);
              }}
              className="dropdown-input"
            />
            <IoChevronDown className="dropdown-icon" />
          </div>

          {showDropdown && (
            <ul className="dropdown-list">
              {filteredDistricts.length > 0 ? (
                filteredDistricts.map((d) => (
                  <li key={d.district_id} onClick={() => handleSelect(d)}>
                    {d.district_name}
                  </li>
                ))
              ) : (
                <li>No districts found</li>
              )}
            </ul>
          )}
        </div>

        <button
          className="next-btn"
          onClick={handleNext}
          disabled={!selectedDistrict}
        >
          Next
        </button>
      </div>

      {/* Popup */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h2>Alert</h2>
            <p>{popupMessage}</p>
            <div className="popup-buttons">
              <button
                className="ok-btn"
                onClick={() => (window.location.href = "/ValidVote")}
              >
                OK
              </button>
              <button
                className="cancel-btn"
                onClick={() => setShowPopup(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectDistrict;
