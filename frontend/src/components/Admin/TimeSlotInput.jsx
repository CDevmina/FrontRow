import React from 'react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function TimeSlotInput({ timeSlots, handleTimeChange, handleDeleteTimeSlot, handleAddTimeSlot }) {
  return (
    <div>
      <label htmlFor="timeSlots" className="block text-sm font-medium text-paper pb-2">
        Screening Time Slots
      </label>
      {timeSlots.map((slot, index) => (
        <div key={index} className="flex space-x-4 mb-4">
          <DatePicker
            selected={slot.startTime}
            onChange={(time) => handleTimeChange(index, "startTime", time)}
            className="p-2 w-full border border-gray-300 rounded-md shadow-sm text-black"
            showTimeSelect
            timeIntervals={15}
            dateFormat="MMMM d, yyyy h:mm aa"
          />
          <button
            type="button"
            onClick={() => handleDeleteTimeSlot(index)}
            className="bg-amber-400 text-velvet-900 py-1 px-4 rounded-md hover:scale-105 hover:bg-amber-300"
          >
            Delete
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={handleAddTimeSlot}
        className="bg-green-600 text-paper py-1 px-4 rounded-md hover:scale-105 hover:bg-green-800"
      >
        Add Time Slot
      </button>
    </div>
  );
}

export default TimeSlotInput;
