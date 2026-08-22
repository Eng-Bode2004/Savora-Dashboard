$dir = "D:\Projects\Jewar\Dashboard"
$files = Get-ChildItem -Path $dir -Recurse -Include *.js, *.vue, *.json -Exclude *node_modules*, *dist*

foreach ($file in $files) {
    if ($file.FullName -match "node_modules" -or $file.FullName -match "dist") { continue }
    $content = Get-Content $file.FullName -Raw
    $original = $content

    # URL Updates
    $content = $content -replace 'savora-chiefprofileservices-production\.up\.railway\.app', 'jewarshopowner-services-production.up.railway.app'
    $content = $content -replace '/api/v2/chief-profile', '/api/v2/shop-owner-profile'
    
    # Schema field updates
    $content = $content -replace 'kitchen_open', 'shop_open'
    $content = $content -replace 'kitchen_address', 'shop_address'
    $content = $content -replace 'Items_Can_Make_Status', 'Products_Status'
    $content = $content -replace 'Health_Certificate_Status', 'Commercial_Register_Status'
    $content = $content -replace 'Health_Certificate', 'Commercial_Register'
    
    # Also for customer profile
    $content = $content -replace 'preferred_dishes', 'favorite_items'
    
    if ($original -cne $content) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8
        Write-Host "Updated $($file.FullName)"
    }
}
