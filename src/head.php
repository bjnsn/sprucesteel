
<!DOCTYPE html>
<!--[if lte IE 8]>    <html lang="en" class="lteIE8"> <![endif]-->
<html>
	<head>
		<meta charset='utf-8'>
		<meta content='IE=edge,chrome=1' http-equiv='X-UA-Compatible' />
		<title>Spruce & Steel</title>
		<meta content='Window display design and sculptural art for beautiful Portland Oregon' name='description' />
		<meta content='Brett Johnson' name='author' />
		<meta content='width=device-width, initial-scale=1.0, maximum-scale=2.0' name='viewport' />

		<!-- Facebook meta data -->
		<meta name="og:title" content="" />
		<meta name="og:description" content="" />
		<meta name="og:type" content="website" />
		<!--<meta name="og:image" content="" />-->

		<!--<link href='http://fonts.googleapis.com/css?family=Domine:400,700' rel='stylesheet' type='text/css'>-->
		<link href='http://fonts.googleapis.com/css?family=Libre+Baskerville:400,700,400italic|News+Cycle:700' rel='stylesheet' type='text/css'>
		<link href='css/style.css?v=0.0.6' rel='stylesheet' />

		<script src="//code.jquery.com/jquery-1.11.1.min.js"></script>

		<script>/* Picture element HTML5 shiv */ document.createElement( "picture" );</script>
		<script src="//cdnjs.cloudflare.com/ajax/libs/picturefill/3.0.2/picturefill.min.js" async></script>

		<!--<script src="js/jquery-2.0.3.js"></script>
		<script src="js/underscore-1.6.0.js"></script>-->

		<script>
		$(function(){
			//rehydrate -addresses-
			$('.emRehydrate').each(function() {
				var $this = $(this);
				var url = $this.attr('data-nm') +'@'+$this.attr('data-dom');
				$this.attr('href', 'mailto:'+url);
				$this.text(url);

			})
		});
		</script>

	</head>
