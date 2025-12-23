$target = "d:\python\CS-main\index.html"
$content = Get-Content $target
$p1 = $content[0..23]
$p1 += '  <link rel="stylesheet" href="assets/css/style.css">'
$p2 = $content[831..1776]
$p2 += '  <script src="assets/js/core.js"></script>'
$p2 += '  <script src="assets/js/visuals.js"></script>'
$p2 += '  <script src="assets/js/tools.js"></script>'
$p2 += '  <script src="assets/js/learning.js"></script>'
$p3 = $content[5138..($content.Length-1)]
($p1 + $p2 + $p3) | Set-Content $target
