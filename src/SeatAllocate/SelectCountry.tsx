import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { IoArrowForward } from "react-icons/io5";
import '../Design/SelectCountry.css';
import countries from "../Data/countries";

const SelectCountry = () => {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  // Handle "Next" button click
  const handleNext = async () => {
    if (!country) return; // Ensure a country is selected

    try {
      const response = await fetch("http://localhost:8080/User/country", {
        method: "POST", 
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ country_name: country }),
      });

      const data = await response.json();
      console.log("Backend response:", data);

      if (data.status === "success") {
        // Navigate to the number of districts page
        window.location.href = "/numberOfDistrict";
      } else {
        alert(data.message || "Something went wrong!");
      }
    } catch (error) {
      console.error("Error saving country:", error);
      alert("Failed to save country. Try again.");
    }
  };

  // Filter countries based on search input
  const filteredCountries = countries.filter((c) =>
    c.toLowerCase().startsWith(search.toLowerCase())
  );

  return (
    <div className="select-country">
      <div className="overlay"></div>

      <div className="search-wrapper">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search Country"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowDropdown(true);
            }}
            className="search-input"
          />
          <div className="vl"></div>
          <button
            className="arrow-button"
            onClick={handleNext}
            disabled={!country} // Disabled until a country is selected
          >
            <IoArrowForward size={22} color="white" />
          </button>
        </div>

        {/* Dropdown menu */}
        {showDropdown && search && (
          <div className="dropdown">
            {filteredCountries.length > 0 ? (
              filteredCountries.map((c, i) => (
                <div
                  key={i}
                  className="dropdown-item"
                  onClick={() => {
                    setCountry(c); // Select country
                    setSearch(c);  // Fill input with country name
                    setShowDropdown(false); // Close dropdown
                  }}
                >
                  {c}
                </div>
              ))
            ) : (
              <div className="dropdown-item">No results found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectCountry;
