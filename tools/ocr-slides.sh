#!/bin/bash
U=/mnt/user-data/uploads/Bioengineering
ocr_pdf() {
  f="$1"; tag="$2"; d=~/work/ocr/img_$tag; mkdir -p $d
  pdftoppm -r 120 -gray -png "$f" $d/p
  ls $d/*.png | sort -V | xargs -P 2 -I{} sh -c 'tesseract "{}" "{}" --psm 3 >/dev/null 2>&1'
  out=~/work/ocr/$tag.txt; : > $out
  for img in $(ls $d/*.png | sort -V); do pg=$(basename $img .png | sed 's/p-0*//'); echo "=== PAGE $pg ===" >> $out; cat $img.txt >> $out; done
  echo "done $tag" >> ~/work/ocr/log
}
ocr_pdf $U/past_exams/251219_exam_corrected.pdf E25
ocr_pdf $U/past_exams/27020_F26_exam_proofs_corrected.pdf F26c
ocr_pdf $U/exercises/Weeks1-6_corrected.pdf weeks
ocr_pdf "$U/slides/BIO1_with_comments - Copy.pdf" BIO1
ocr_pdf $U/slides/BIO2_pdf_withcomments.pdf BIO2
ocr_pdf $U/slides/BIO3.pdf BIO3
ocr_pdf $U/slides/BIO4_pdf_withcomments.pdf BIO4
ocr_pdf "$U/slides/BIO- M06 - AI and big data in biology_2026_Fall.pdf" BIO6
for k in "$U/additional info"/*.pdf; do b=$(basename "$k" .pdf); ocr_pdf "$k" "K_$b"; done
ocr_pdf $U/past_exams/27020_F26_exam_proofs.pdf F26
echo ALLDONE >> ~/work/ocr/log
