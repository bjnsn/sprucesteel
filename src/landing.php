


	<div class="slidesWrap">
		<ul class="slides">
			<!---->
			<li class="active"><img data-src="img/slides/lightbox_compose.jpg" /></li>
			<li><img data-src="img/slides/cameo_compose.jpg" /></li>
			<li><img data-src="img/slides/paper_flowers_compose.jpg" /></li>
			<li><img data-src="img/slides/chevrons_compose.jpg" /></li>
			<li><img data-src="img/slides/birdwire_compose.jpg" /></li>
			<li><img data-src="img/slides/copper_wreath.jpg" /></li>
			<li><img data-src="img/slides/wrapped_branches_compose.jpg" /></li>
			<li><img data-src="img/slides/pinwheel_compose.jpg" /></li>
		</ul>

		<nav>
			<div class="prev disabled" alt="previous slide">
				<svg class="icon"><use xlink:href="#left-arrow" /></svg>
			</div>
			<div class="next" alt="next slide">
				<svg class="icon"><use xlink:href="#right-arrow" /></svg>
			</div>
		</nav>

		<div class="slidesFooter active">
			<a class="slidesTout" href="us.php">
				<span class="smallCaps">Spaces of Life and Beauty</span> Our goal is to create a sense of place and community by fusing interior design and sculptural art.</a>
		</div>
	</div>

		


	<script>
	$(function() {

		function onResize() {
			//update slides cropping
			
			var proportion = 16/9,
			headerHt = $header.height(),
			ht = $window.height(),
			wd = $window.width(),
			wrapHt = ht - headerHt;

			var navTop = Math.round(0.75 * (wrapHt - $slidesFooter.height() - 45 - 35) );
			console.log(navTop);
			$slidesNav.css('top',  navTop);


			if(wd / wrapHt < proportion) {
				var slidesWd = wrapHt * proportion;
				//crop horizontally
				$slides.css({
					width: slidesWd,
					left: -(slidesWd - wd) * 0.5,
					height: wrapHt,
					top: 0
				});
			} else {
				var slidesHt = wd / proportion;

				//crop vertically
				$slides.css({
					width: wd,
					left: 0,
					height: slidesHt,
					top: -(slidesHt - wrapHt) * 0.5
				});
			}

			$slidesWrap.css('height', wrapHt);
		}


		function updateArrows() {
			$prev.removeClass('disabled');
			
		}

		function next() {
			$slidesItems.eq(activeIdx).removeClass('active');
			activeIdx = (activeIdx + 1 ) % $slidesItems.length;
			$slidesItems.eq(activeIdx).addClass('active');
			$slidesFooter.removeClass('active');

			updateArrows();
		}

		function prev() {
			$slidesItems.eq(activeIdx).removeClass('active');
			activeIdx = (activeIdx - 1 + $slidesItems.length) % $slidesItems.length;
			$slidesItems.eq(activeIdx).addClass('active');
			$slidesFooter.removeClass('active');

			updateArrows();
		}

		function wireup() {
			$prev.click(prev);
			$next.click(next);
		}

		function loadSlides() {
			var $imgs = $('.slides img').
			each(function(){
				var $this = $(this);
				$this.attr('src', $this.attr('data-src'));
			})
		}

		var activeIdx = 0;

		var $window = $(window),
		$header = $('header'),
		$slidesWrap = $('.slidesWrap'),
		$slidesNav = $slidesWrap.find('nav'),
		$slidesFooter = $slidesWrap.find('.slidesFooter'),
		$slides = $('.slides'),
		$slidesItems = $slides.find('li'),
		$prev = $slidesNav.find('.prev'),
		$next = $slidesNav.find('.next');

		
		loadSlides();
		wireup();
		onResize();

		$window.resize(onResize);
		

	});
	</script>
</body>
</html>