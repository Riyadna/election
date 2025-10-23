import React, { useEffect, useState } from "react";
import "../Design/PartyVote.css";

const PartyVote = () => {
  const [country, setCountry] = useState("");
  const [countryId, setCountryId] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState({
    districtName: "",
    districtId: null,
  });
  const [parties, setParties] = useState([]); // [{party_id, party_name}]
  const [votes, setVotes] = useState({}); // {party_id: vote}
  const [currentPartyIndex, setCurrentPartyIndex] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ Fetch country
        const countryRes = await fetch("http://localhost:8080/User/country");
        const countryData = await countryRes.json();
        if (countryData?.country_name) {
          setCountry(countryData.country_name);
          setCountryId(countryData.country_id);
        }

        // ✅ Fetch last selected district
        const districtRes = await fetch("http://localhost:8080/User/selectedDistrict");
        const districtData = await districtRes.json();
        if (districtData?.districtId) {
          setSelectedDistrict({
            districtName: districtData.districtName,
            districtId: districtData.districtId,
          });
        }

        // ✅ Fetch parties using districtId
        if (districtData?.districtId) {
          const partyRes = await fetch(
            `http://localhost:8080/User/partyName?districtId=${districtData.districtId}`
          );
          const partyData = await partyRes.json();

          if (partyData?.status === "success" && partyData.parties.length > 0) {
            setParties(partyData.parties);
          } else {
            console.warn("⚠️ No parties returned:", partyData);
          }

          // ✅ Fetch already stored party votes for this district
          const partyVoteRes = await fetch(
            `http://localhost:8080/User/partyVote?districtId=${districtData.districtId}`
          );
          const partyVoteData = await partyVoteRes.json();

          if (partyVoteData.status === "success") {
            setVotes(partyVoteData.votes); // { party_id: vote }
          } else {
            console.log("No existing votes found");
          }
        }
      } catch (err) {
        console.error("❌ Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  // ✅ Submit votes
  const handleNext = async () => {
    if (currentPartyIndex < parties.length - 1) {
      setCurrentPartyIndex(currentPartyIndex + 1);
    } else {
      // ✅ Submit all votes
      try {
        const res = await fetch("http://localhost:8080/User/partyVote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            districtId: selectedDistrict.districtId,
            votes: votes, // {party_id: vote}
          }),
        });

        const data = await res.json();
        if (data.status === "success") {
          
          window.location.href = "/finalSeat"; // go to results
        } else {
          alert("⚠️ Failed to save votes: " + data.message);
        }
      } catch (err) {
        console.error("❌ Error submitting votes:", err);
        alert("Server error while saving party votes.");
      }
    }
  };

  if (!parties || parties.length === 0) {
    return <p>Loading parties...</p>;
  }

  const currentParty = parties[currentPartyIndex];

  return (
    <div className="district-page">
      <div className="overlay"></div>
      <div className="header">
        <span className="dot"></span>
        <span className="country-name">{country}</span>
      </div>

      <div className="card">
        <h2 className="title">
          {selectedDistrict.districtName} District Party Votes
        </h2>

        <div className="party-input-box">
          <label className="input-label">{currentParty.party_name} Votes</label>
          <input
            type="number"
            value={votes[currentParty.party_id] || ""}
            onChange={(e) =>
              setVotes({
                ...votes,
                [currentParty.party_id]: parseInt(e.target.value, 10) || 0,
              })
            }
            className="district-input"
            placeholder="0"
          />
        </div>

        <div className="count">
          <div className="num">
            {currentPartyIndex + 1}/{parties.length}
          </div>
          <button
            className="next-btn"
            onClick={handleNext}
            disabled={votes[currentParty.party_id] === undefined}
          >
            {currentPartyIndex === parties.length - 1 ? "Submit Votes" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartyVote;
