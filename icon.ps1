Add-Type -AssemblyName System.Drawing

$sizes=16,20,24,28,32,36,40,44,48,56,64,72,80,96,128,256
$images=@()
foreach($n in $sizes){
 $b=[Drawing.Bitmap]::new($n,$n)
 $g=[Drawing.Graphics]::FromImage($b)
 $g.SmoothingMode='AntiAlias'
 $g.InterpolationMode='HighQualityBicubic'
 $g.PixelOffsetMode='HighQuality'
 $g.Clear([Drawing.Color]::Transparent)
 $g.ScaleTransform(($n/24.0),($n/24.0))
 # Single silhouette matching the two 4-unit strokes in the window header.
 $shape=[Drawing.PointF[]]@(
  [Drawing.PointF]::new(3.03,5.56),[Drawing.PointF]::new(5.97,2.84),
  [Drawing.PointF]::new(12,9.37),[Drawing.PointF]::new(18.03,2.84),
  [Drawing.PointF]::new(20.97,5.56),[Drawing.PointF]::new(14.72,12.32),
  [Drawing.PointF]::new(20.57,18.64),[Drawing.PointF]::new(17.63,21.36),
  [Drawing.PointF]::new(12,15.26),[Drawing.PointF]::new(6.37,21.36),
  [Drawing.PointF]::new(3.43,18.64),[Drawing.PointF]::new(9.28,12.32))
 $state=$g.Save()
 $g.TranslateTransform(0,0.65)
 foreach($width in 4,3,2,1,0.5){
  $pen=[Drawing.Pen]::new([Drawing.Color]::FromArgb(16,33,72,115),[single]$width)
  $pen.LineJoin='Round'
  $g.DrawPolygon($pen,$shape)
  $pen.Dispose()
 }
 $g.Restore($state)
 $metal=[Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Rectangle]::new(0,2,24,20),[Drawing.Color]::FromArgb(157,164,176),[Drawing.Color]::White,90.0)
 $g.FillPolygon($metal,$shape);$metal.Dispose()
 $s=[IO.MemoryStream]::new()
 $b.Save($s,[Drawing.Imaging.ImageFormat]::Png)
 $images+=,($s.ToArray())
 if($n -eq 256){[IO.File]::WriteAllBytes("$PWD\icon-preview.png",$s.ToArray())}
 $s.Dispose();$g.Dispose();$b.Dispose()
}

$bin=[IO.BinaryWriter]::new([IO.File]::Create("$PWD\dist\XLite.ico"))
try{
 $bin.Write([uint16]0);$bin.Write([uint16]1);$bin.Write([uint16]$sizes.Count)
 $off=6+16*$sizes.Count
 for($i=0;$i -lt $sizes.Count;$i++){
 $dim=[byte]($sizes[$i]%256)
 $bin.Write($dim);$bin.Write($dim);$bin.Write([uint16]0);$bin.Write([uint16]1);$bin.Write([uint16]32)
 $bin.Write([int]$images[$i].Length);$bin.Write([int]$off);$off+=$images[$i].Length
 }
 foreach($bytes in $images){$bin.Write([byte[]]$bytes)}
}finally{$bin.Dispose()}
