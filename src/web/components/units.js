const unitSuggestions = [
  'm', 'mm', 'cm', 'm²', 'cm²', 'mm²', 'm³', 'cm³', 'mm³',
  'kg', 'g', 't', 'kg/m', 'kg/m²', 'kg/m³',
  'pcs', 'No.', 'Set', 'Bar', 'Strand', 'Point',
  'hr', 'min', 'day', 'week', 'month',
  'm/hr', 'm/day', 'm²/hr', 'm²/day', 'm³/hr', 'm³/day', 'pcs/hr', 'pcs/day',
  'L', 'mL', 'L/hr', 'L/m', 'L/min', 'm³/min',
  'kW', 'kWh', 'MPa', 'kPa', 'Pa', 'bar', 'kN', 'N', 'kN·m', '°', '%', 'w/c', 'LS', 'ml'
];

const unitInputSelector = [
  'input[name="unit"]',
  'input[name="requestLineUnit"]',
  'input[name="correctionUnit"]',
  'input[name="expenseUnit"]',
  'input[name="mechanicalCostUnit"]'
].join(', ');

function enhanceUnitInputs(container) {
  let suggestions = document.getElementById('yos-unit-suggestions');
  if (!suggestions) {
    suggestions = document.createElement('datalist');
    suggestions.id = 'yos-unit-suggestions';
    unitSuggestions.forEach(unit => {
      const option = document.createElement('option');
      option.value = unit;
      suggestions.append(option);
    });
    document.body.append(suggestions);
  }
  container.querySelectorAll(unitInputSelector).forEach(input => {
    if (!input.hasAttribute('list')) input.setAttribute('list', suggestions.id);
    if (!input.title) input.title = 'Choose a suggested unit or type another unit from the source document.';
  });
}

document.addEventListener('focusin', event => {
  if (event.target.matches?.(unitInputSelector)) enhanceUnitInputs(event.target.parentElement);
});
