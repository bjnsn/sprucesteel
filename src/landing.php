	<div class="landing">


		<ul class="slides">
			<li><img data-src="img/slides/assist.jpg" data-text-color="#000"/></li>
			<li><img data-src="img/slides/entrance.jpg" data-text-color="#FFF"/></li>
			<li><img data-src="img/slides/lightbox.jpg" data-text-color="#000"/></li>
			<li><img data-src="img/slides/college.png" data-text-color="#000"/></li>
			<li><img data-src="img/slides/sofa.jpg" data-text-color="#000"/></li>
			<li><img data-src="img/slides/second-floor.jpg" data-text-color="#FFF"/></li>
			<li><img data-src="img/slides/mantle.jpg" data-text-color="#000"/></li>
		</ul>

		<div class="tout">
			<a class="toutLink" href="us.php">
			Make it beautiful &rsaquo;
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
				$toutTxt.css('color', $img.attr('data-text-color'));


				next(idx, 4000);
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
			 var wd = $body.width();
			$tout.css('font-size', (wd * 0.025)+'px');
		}



		var $win, $body, $curImg, $imgs, numImgs, $toutTxt;

		$win = $(window);
		$body = $('body');

		$toutTxt = $('.toutLink');
		$imgs = $('.slides img');
		numImgs = $imgs.length;
		next(-1, 0);

		var $tout = $('.tout');
		$win.on('resize', _.throttle(onResize, 100));
		onResize();

	});
	</script>
</body>
</html>