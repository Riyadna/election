import React, { useEffect, useState } from "react";
import '../Design/DistrictDetails.css'

interface CountryData {
  country_id: number;
  country_name: string;
}

interface District {
  district_id: number;
  district_name: string;
}

const PartyCount: React.FC = () => {
  const [country, setCountry] = useState("");
  const [countryData, setCountryData] = useState<CountryData | null>(null);

  const [districts, setDistricts] = useState<District[]>([]);
  const [districtCount, setDistrictCount] = useState(0);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState(""); // party count input
  const [partyCounts, setPartyCounts] = useState<number[]>([]);
  const [partyNames, setPartyNames] = useState<string[][]>([]);
  const [currentPartyIndex, setCurrentPartyIndex] = useState(0);
  const [partyInput, setPartyInput] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const countryRes = await fetch("http://localhost:8080/User/country");
        const data: CountryData = await countryRes.json();

        if (!data || !data.country_name) {
          alert("⚠️ No country found. Please select country first.");
          window.location.href = "/selectCountry";
          return;
        }
        setCountry(data.country_name);
        setCountryData(data);

        const districtRes = await fetch(
          `http://localhost:8080/User/districtName?countryId=${data.country_id}`
        );
        const districtData = await districtRes.json();

        if (
          districtData.status !== "success" ||
          !Array.isArray(districtData.districts)
        ) {
          alert("⚠️ No districts found. Please enter district names first.");
          window.location.href = "/numberOfDistrict";
          return;
        }

        setDistricts(districtData.districts);
        setDistrictCount(districtData.districts.length);
        setPartyCounts(new Array(districtData.districts.length).fill(0));
        setPartyNames(new Array(districtData.districts.length).fill(null).map(() => []));
      } catch (err) {
        console.error("Error fetching data:", err);
        alert("⚠️ Failed to fetch country or districts.");
      }
    };

    fetchData();
  }, []);

  const handleNext = async () => {
    if (!countryData) return;
    const currentDistrict = districts[currentIndex];

    // Step 1: Save party count
    if (partyCounts[currentIndex] === 0) {
      if (!inputValue.trim()) return;

      const count = parseInt(inputValue, 10);
      const updatedCounts = [...partyCounts];
      updatedCounts[currentIndex] = count;
      setPartyCounts(updatedCounts);

      const updatedNames = [...partyNames];
      updatedNames[currentIndex] = new Array(count).fill("");
      setPartyNames(updatedNames);

      try {
        const res = await fetch("http://localhost:8080/User/partyCount", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            country_id: countryData.country_id,
            district_id: currentDistrict.district_id, // ✅ use district_id
            party_count: count,
          }),
        });
        const data = await res.json();
        if (data.status !== "success") {
          alert("⚠️ Failed to save party count: " + data.message);
          return;
        }
      } catch (err) {
        console.error("Error saving party count:", err);
      }

      setInputValue("");
    }
    // Step 2: Save party names
    else {
      if (!partyInput.trim()) return;

      const updatedParties = [...partyNames];
      updatedParties[currentIndex][currentPartyIndex] = partyInput.trim();
      setPartyNames(updatedParties);
      setPartyInput("");

      if (currentPartyIndex < partyCounts[currentIndex] - 1) {
        setCurrentPartyIndex(currentPartyIndex + 1);
      } else if (currentIndex < districtCount - 1) {
        setCurrentIndex(currentIndex + 1);
        setCurrentPartyIndex(0);
      } else {
        // Submit all party names
        try {
          for (let i = 0; i < districtCount; i++) {
            const res = await fetch("http://localhost:8080/User/partyName", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                district_id: districts[i].district_id, // ✅ fixed
                parties: updatedParties[i],
              }),
            });
            const data = await res.json();
            if (data.status !== "success") {
              alert(
                "⚠️ Failed to save party names for " +
                  districts[i].district_name +
                  ": " +
                  data.message
              );
              return;
            }
          }
          
          window.location.href = "/selectDistrict";
        } catch (err) {
          console.error("Error saving party names:", err);
          alert("⚠️ Failed to save party names");
        }
      }
    }
  };

  return (
    <div className="district-page">
      <div className="overlay"></div>
      <div className="header">
        <span className="dot"></span>
        <span className="country-name">{country}</span>
      </div>
      <div className="card">
        <h2 className="title">
          Party Details for {districts[currentIndex]?.district_name}
        </h2>

        {partyCounts[currentIndex] === 0 && (
          <>
            <label className="input-label">Party Count</label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="district-input"
            />
          </>
        )}

        {partyCounts[currentIndex] > 0 && (
          <>
            <label className="input-label">Party Name</label>
            <input
              type="text"
              value={partyInput}
              onChange={(e) => setPartyInput(e.target.value)}
              className="district-input"
            />
          </>
        )}                          
          <button
            className="next-btn"
            onClick={handleNext}
            disabled={
              partyCounts[currentIndex] === 0
                ? !inputValue.trim()
                : !partyInput.trim()
            }
          >
            {currentIndex + 1 === districtCount &&
            currentPartyIndex + 1 === partyCounts[currentIndex]
              ? "Submit"
              : "Next"}
          </button>
          <div className="count">
          {currentIndex + 1}/{districtCount}
          </div>
      </div>
    </div>
  );
};

export default PartyCount;
