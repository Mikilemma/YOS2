Add-Type -AssemblyName System.IO.Compression

function Read-BoqRows($fileName, $sheetNo = 2) {
  $file = [IO.File]::Open((Resolve-Path $fileName).Path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite)
  $zip = [IO.Compression.ZipArchive]::new($file, [IO.Compression.ZipArchiveMode]::Read)
  try {
    function Read-ZipXml($path) {
      $entry = $zip.GetEntry($path)
      $reader = [IO.StreamReader]::new($entry.Open())
      try { return [xml]$reader.ReadToEnd() } finally { $reader.Dispose() }
    }
    $stringsXml = Read-ZipXml 'xl/sharedStrings.xml'
    $strings = @($stringsXml.sst.si | ForEach-Object { ($_.SelectNodes('.//*[local-name()="t"]') | ForEach-Object { $_.'#text' }) -join '' })
    $sheet = Read-ZipXml "xl/worksheets/sheet$sheetNo.xml"
    $rows = @{}
    foreach ($row in $sheet.worksheet.sheetData.row) {
      $values = @{}
      foreach ($cell in $row.c) {
        if ($cell.r -notmatch '^([A-F])[0-9]+$') { continue }
        $column = $Matches[1]
        $value = if ($cell.t -eq 's') { $strings[[int]$cell.v] } elseif ($cell.t -eq 'inlineStr') { $cell.is.t } else { $cell.v }
        $values[$column] = "$value"
      }
      $rows[[int]$row.r] = $values
    }
    return $rows
  } finally { $zip.Dispose(); $file.Dispose() }
}

$shoring = Read-BoqRows 'YAFRA_QUOTATION_SHORING_PROJECT NAME_REV00.xlsx'
$nailing = Read-BoqRows 'YAFRA_QUOTATION_NAILLING_PROJECT NAME_REV00.xlsx'
$shoringSpecifications = Read-BoqRows 'YAFRA_QUOTATION_SHORING_PROJECT NAME_REV00.xlsx' 5
$nailingSpecifications = Read-BoqRows 'YAFRA_QUOTATION_NAILLING_PROJECT NAME_REV00.xlsx' 4
$shoringSpecRows = @{13=2;56=7;58=19;62=39;64=55;66=68;71=83;73=83;75=83;81=94;85=105;87=105;91=113;95=124;97=124}
$nailingSpecRows = @{32=5;34=6;36=18;38=28}
$shoringBillable = @(13,25,27,29,33,35,37,41,43,45,49,51,53,56,58,62,64,66,71,73,75,77,81,85,87,91,95,97)
$nailingBillable = @(15,23,25,27,29,32,34,36,38)
$catalog = @()
foreach ($row in $shoringBillable) {
  $values = $shoring[$row]
  $workType = if ($row -ge 25 -and $row -le 58) { 'Piling' } else { 'Shoring' }
  $group = if ($row -in @(25,27,29)) { 'Shoring piles - design set 1' } elseif ($row -in @(33,35,37)) { 'Shoring piles - design set 2' } elseif ($row -in @(41,43,45)) { 'Shoring piles - design set 3' } elseif ($row -in @(49,51,53)) { 'Shoring piles - design set 4' } elseif ($row -in @(56,58)) { 'Shoring piles' } elseif ($row -in @(62,64,66)) { 'Shotcrete membrane' } elseif ($row -in @(71,73,75,77)) { 'Tie-back anchors' } elseif ($row -in @(81,85,87)) { 'Top tie beam' } elseif ($row -in @(91,95,97)) { 'Anchor waler beam' } else { 'General' }
  if (-not $values['B'] -or -not $values['C']) { throw "Incomplete shoring BOQ row $row" }
  $specRow = $shoringSpecRows[$row]
  if ($specRow -and -not $shoringSpecifications[$specRow]['B']) { throw "Missing shoring specification row $specRow" }
  $catalog += [ordered]@{row=$row;itemNo="SH-$row";workType=$workType;group=$group;description=$values['B'];unit=$values['C'];rateOnly=($values['D'] -match 'RATE ONLY');defaultQuantity=$(if ($row -eq 13) { 1 } else { $null });sheet='BOQ SHORING';specRow=$specRow}
}
foreach ($row in $nailingBillable) {
  $values = $nailing[$row]
  $group = if ($row -in @(23,25,27,29)) { 'Nail borehole drilling' } elseif ($row -eq 32) { 'Shotcrete' } elseif ($row -eq 34) { 'Mesh reinforcement' } elseif ($row -eq 36) { 'Nail grouting' } elseif ($row -eq 38) { 'Nail reinforcement' } else { 'General' }
  if (-not $values['B'] -or -not $values['C']) { throw "Incomplete soil nailing BOQ row $row" }
  $specRow = $nailingSpecRows[$row]
  if ($specRow -and -not $nailingSpecifications[$specRow]['B']) { throw "Missing soil nailing specification row $specRow" }
  $catalog += [ordered]@{row=$row;itemNo="SN-$row";workType='Soil Nailing';group=$group;description=$values['B'];unit=$values['C'];rateOnly=$false;defaultQuantity=$(if ($row -eq 15) { 1 } else { $null });sheet='BOQ Soil Nailling';specRow=$specRow}
}
$json = ConvertTo-Json -InputObject $catalog -Depth 4
$output = Join-Path (Resolve-Path .) 'src/web/components/quotation-boq-catalog.js'
$header = "// Billable BOQ rows from the supplied shoring and nailing quotation workbooks (REV00).`n"
$specifications = @()
$shoringSpecItems = @(2,3,7,8) + @(17..28) + @(38..43) + @(54,55) + @(67..72) + @(81..84) + @(93,94,104,105,113,114,123,124) + @(134..139)
foreach ($row in $shoringSpecItems) {
  $description = $shoringSpecifications[$row]['B'].Trim()
  if (-not $description) { throw "Missing shoring specification row $row" }
  $workType = if ($row -in @(7,8) -or $row -ge 17 -and $row -le 28 -or $row -in @(136,137,139)) { 'Piling' } elseif ($row -eq 138) { 'Micro Piling' } else { 'Shoring' }
  $group = if ($row -le 3) { 'Mobilization' } elseif ($row -le 8) { 'Reinforcement cage' } elseif ($row -le 28) { 'Piling concrete' } elseif ($row -le 43) { 'Shotcrete membrane' } elseif ($row -le 55) { 'Mesh reinforcement' } elseif ($row -le 72) { 'Reinforced shotcrete' } elseif ($row -le 84) { 'Tie-back anchors' } elseif ($row -le 105) { 'Top tie beam' } elseif ($row -le 124) { 'Anchor waler beam' } else { 'Wall / piling system' }
  $specifications += [ordered]@{id="SH-SP-$row";row=$row;workType=$workType;group=$group;description=$description;sheet='SPECIFICATIONS'}
}
foreach ($row in @(4,5,6,17,18,28,29)) {
  $description = $nailingSpecifications[$row]['B'].Trim()
  if (-not $description) { throw "Missing soil nailing specification row $row" }
  $group = if ($row -le 5) { 'Shotcrete' } elseif ($row -eq 6) { 'Mesh reinforcement' } elseif ($row -le 18) { 'Nail grouting' } else { 'Nail reinforcement' }
  $specifications += [ordered]@{id="SN-SP-$row";row=$row;workType='Soil Nailing';group=$group;description=$description;sheet='SPECIFICATIONS'}
}
$specJson = ConvertTo-Json -InputObject $specifications -Depth 4
[IO.File]::WriteAllText($output, $header + "const quotationBoqTemplates = $json;`nconst quotationSpecifications = $specJson;`n", [Text.UTF8Encoding]::new($false))
