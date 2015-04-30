	<div class="landingClip">
	<div class="landing">


		<ul class="slides">
			<li><img data-src="img/slides/assist.jpg" /></li>
			<li><img data-src="img/slides/entrance.jpg" /></li>
			<li><img data-src="img/slides/lightbox.jpg" /></li>
			<li><img data-src="img/slides/college.png" /></li>
			<li><img data-src="img/slides/sofa.jpg" /></li>
			<li><img data-src="img/slides/bodhi-sketch.jpg" /></li>
			<li><img data-src="img/slides/mantle.jpg" /></li>
			<li><img data-src="img/slides/bath-remodel-sketch.jpg" /></li>
		</ul>

		<a class="overview" href="us.php">
			<span class="smallCaps">Our mission</span> is to design spaces that bring life &mdash; ones that help older adults continue to enjoy the homes they love &mdash; and gathering places that give life to neighborhoods.
		</a>

	</div>
</div>

	<script>
	$(function() {
		//cycle through images



		function next(prevIdx, delay) {
			console.log('slides');
			function loaded() {
				console.log('loaded');
				isLoaded = true;
				check();
			}

			function delayed() {
				isDelayed = true;
				check();
			}

			function check() {
				if(isDelayed && isLoaded) {
					swap();
				}
			}

			function swap() {
				if($curImg) {
					$curImg.removeClass('active');
				}
				$curImg = $img;
				$img.addClass('active');

				next(idx, 5500);
			}

			var isLoaded = false, isDelayed = false;
			var idx = (prevIdx + 1) % numImgs;
			var $img = $imgs.eq(idx);

			if($img[0].src && $img[0].height) {
				console.log('preLoaded');
				isLoaded = true;
			} else {
				$img[0].onload = loaded;
				$img.attr('src', $img.attr('data-src')); 
			}
			
			
			setTimeout(delayed, delay);
		}

		function onResize() {
			var wd = $body.width(),
			ht = $win.height() - landingTop,
			targRatio = 16/9,
			spaceRatio =  wd/ht,
			wdScl = Math.max(1, targRatio/spaceRatio);

			$landing.css('width', (wd * wdScl) +'px');
		}



		var $win, $body, $curImg, $imgs, numImgs, $landing, landingTop;

		$win = $(window);
		$body = $('body');
		$landing = $('.landing');
		landingTop = $landing.offset().top;

		$imgs = $('.slides img');
		numImgs = $imgs.length;
		next(-1, 0);

		$win.on('resize', _.throttle(onResize, 100));
		onResize();

	});
	</script>
</body>
</html>